import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import (
    verify_password,
    hash_password,
    create_access_token,
    get_current_user,
)
from app.models.user import User
from app.models.password_reset import PasswordResetToken
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    ForgotPasswordRequest,
    VerifyResetTokenRequest,
    SetPasswordRequest,
    SetPasswordResponse,
    GoogleLoginRequest,
    ChangePasswordRequest,
    ChangeEmailRequest,
)
from app.schemas.user import UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_dict(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "status": user.status,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not user.hashed_password or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if user.status != "active":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is inactive")
    token = create_access_token({"sub": user.id})
    return {"token": token, "user": _user_dict(user)}


@router.post("/google", response_model=LoginResponse)
def google_login(body: GoogleLoginRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    
    try:
        # Verify Google ID token
        if settings.google_client_id:
            # Use configured client_id if available (production)
            idinfo = id_token.verify_oauth2_token(
                body.credential,
                google_requests.Request(),
                settings.google_client_id,
            )
        else:
            # For development: decode Google token without strict audience verification
            import json
            import base64
            parts = body.credential.split('.')
            if len(parts) != 3:
                raise ValueError("Invalid token structure")
            # Decode payload (base64url decode)
            payload_bytes = base64.urlsafe_b64decode(parts[1] + '==')
            idinfo = json.loads(payload_bytes)
            # Basic validation
            if 'email' not in idinfo or 'iss' not in idinfo:
                raise ValueError("Invalid token claims")
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid or expired token: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token validation failed: {str(e)}"
        )

    email = idinfo.get("email")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Google account has no email")

    user = db.query(User).filter(User.email == email).first()
    
    # Auto-register new users on first Google Sign-In
    if not user:
        # Extract profile information from Google token
        full_name = idinfo.get("name", "Google User")
        profile_photo = idinfo.get("picture")  # Google provides profile picture URL
        
        # Create new user with auto-registration
        user = User(
            email=email,
            full_name=full_name,
            role="viewer",  # Default role for auto-registered users
            status="active",
            auth_provider="google",
            profile_photo=profile_photo,
            hashed_password=None,  # No password for Google-authenticated users
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"[AUTH] Auto-registered new Google user: {email} (ID: {user.id})")
    
    # Verify account is active
    if user.status != "active":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is inactive")

    # Update auth provider if user was previously local-only
    if user.auth_provider == "local" and user.hashed_password:
        user.auth_provider = "google"
        db.commit()
    
    # Update profile photo if provided by Google
    profile_photo = idinfo.get("picture")
    if profile_photo and user.profile_photo != profile_photo:
        user.profile_photo = profile_photo
        db.commit()

    token = create_access_token({"sub": user.id})
    return {"token": token, "user": _user_dict(user)}


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        return {"message": "If the email exists, a reset link has been sent"}
    reset_token = secrets.token_urlsafe(32)
    db_token = PasswordResetToken(
        user_id=user.id,
        token=reset_token,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    )
    db.add(db_token)
    db.commit()
    # TODO: send email with reset link: {frontend_url}/reset-password?token={reset_token}
    print(f"[DEV] Password reset token for {user.email}: {reset_token}")
    return {"message": "If the email exists, a reset link has been sent"}


@router.post("/verify-reset-token")
def verify_reset_token(body: VerifyResetTokenRequest, db: Session = Depends(get_db)):
    db_token = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token == body.token, PasswordResetToken.used == False)
        .first()
    )
    if not db_token or db_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired token")
    return {"message": "Token is valid"}


@router.post("/set-password", response_model=SetPasswordResponse)
def set_password(body: SetPasswordRequest, db: Session = Depends(get_db)):
    db_token = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token == body.token, PasswordResetToken.used == False)
        .first()
    )
    if not db_token or db_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == db_token.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.hashed_password = hash_password(body.password)
    db_token.used = True
    db.commit()

    token = create_access_token({"sub": user.id})
    return {"token": token}


@router.get("/google-client-id")
def google_client_id():
    settings = get_settings()
    return {"client_id": settings.google_client_id}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/change-password")
def change_password(
    body: ChangePasswordRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if len(body.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters",
        )
    # If the account already has a password, the current one must be provided
    # and correct. Accounts with no local password yet (e.g. Google sign-in)
    # can set one directly since they are already authenticated via their token.
    if user.hashed_password:
        if not body.current_password or not verify_password(body.current_password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )
    user.hashed_password = hash_password(body.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


@router.post("/change-email")
def change_email(
    body: ChangeEmailRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    new_email = str(body.new_email).strip().lower()
    if user.hashed_password:
        if not body.current_password or not verify_password(body.current_password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )
    if new_email != user.email:
        existing = db.query(User).filter(User.email == new_email, User.id != user.id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="That email is already in use by another account",
            )
    user.email = new_email
    db.commit()
    db.refresh(user)
    return {"message": "Email updated successfully", "user": _user_dict(user)}
