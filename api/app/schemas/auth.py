from __future__ import annotations

from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    token: str
    user: dict


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyResetTokenRequest(BaseModel):
    token: str


class SetPasswordRequest(BaseModel):
    token: str
    password: str


class SetPasswordResponse(BaseModel):
    token: str | None = None


class GoogleLoginRequest(BaseModel):
    credential: str


class ChangePasswordRequest(BaseModel):
    current_password: str | None = None
    new_password: str


class ChangeEmailRequest(BaseModel):
    current_password: str | None = None
    new_email: EmailStr
