import io
import json
import os
import re
from typing import Any, Dict, List

import requests
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.dependencies import get_current_user
from app.models import User

router = APIRouter(prefix="/import", tags=["document-import"])


def _extract_text_from_file(filename: str, content: bytes) -> str:
    lower = (filename or "").lower()
    if lower.endswith(".txt"):
        return content.decode("utf-8", errors="replace")

    if lower.endswith(".pdf"):
        try:
            from pypdf import PdfReader

            reader = PdfReader(io.BytesIO(content))
            pages = [page.extract_text() or "" for page in reader.pages]
            return "\n".join(pages).strip()
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Failed to read PDF: {exc}")

    if lower.endswith(".docx"):
        try:
            from docx import Document

            doc = Document(io.BytesIO(content))
            parts: List[str] = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    cells = [c.text.strip() for c in row.cells if c.text.strip()]
                    if cells:
                        parts.append(" | ".join(cells))
            return "\n".join(parts).strip()
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Failed to read Word (.docx): {exc}")

    raise HTTPException(
        status_code=400,
        detail="Unsupported file format. Please upload a .pdf, .docx, or .txt file.",
    )


def _parse_with_gemini(text: str, api_key: str) -> Dict[str, List[Dict[str, Any]]]:
    prompt = f"""You are a structured data extractor for an academic research laboratory website (Aazhi Research Laboratory, NITTTR Chennai).
Extract all records from the following document and classify them into these exact JSON keys:
- "publications": array of {{ "title": string, "authors": string, "subtype": "Journal" | "Conference" | "Book", "journal": string, "date": string }}
- "projects": array of {{ "title": string, "fundingAgency": string, "duration": string, "amount": string, "status": "Ongoing" | "Completed", "type": "external" | "internal" | "phd" | "student", "description": string }}
- "awards": array of {{ "title": string, "recipient": string, "organization": string, "date": string, "category": "faculty" | "student" }}
- "training": array of {{ "title": string, "role": "coordinator" | "resource_person" | "host" | "internship", "venue": string, "date": string, "description": string }}
- "academics": array of {{ "title": string, "type": "talk" | "bos" | "dc", "institution": string, "date": string, "description": string }}
- "collaborations": array of {{ "title": string, "type": "mou" | "partner" | "consultancy", "organization": string, "date": string, "description": string }}

Return ONLY valid JSON with those 6 keys (empty arrays if none found). Do not include markdown fences.

DOCUMENT TEXT:
{text[:30000]}
"""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
    resp = requests.post(
        url,
        json={
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
        },
        timeout=45,
    )
    resp.raise_for_status()
    data = resp.json()
    raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
    raw_text = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text.strip())
    parsed = json.loads(raw_text)
    for key in ["publications", "projects", "awards", "training", "academics", "collaborations"]:
        if key not in parsed or not isinstance(parsed[key], list):
            parsed[key] = []
    return parsed


def _parse_rule_based(text: str) -> Dict[str, List[Dict[str, Any]]]:
    sections: Dict[str, List[Dict[str, Any]]] = {
        "publications": [],
        "projects": [],
        "awards": [],
        "training": [],
        "academics": [],
        "collaborations": [],
    }
    current_section = "publications"
    current_subtype = "Journal"

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or len(line) < 4:
            continue

        lower = line.lower()
        # Detect section headings
        if len(line) < 80 and any(k in lower for k in ["journal", "conference", "book", "publication"]):
            current_section = "publications"
            if "conference" in lower:
                current_subtype = "Conference"
            elif "book" in lower:
                current_subtype = "Book"
            else:
                current_subtype = "Journal"
            continue
        if len(line) < 80 and any(k in lower for k in ["project", "funded", "sponsored", "phd", "research work"]):
            current_section = "projects"
            continue
        if len(line) < 80 and any(k in lower for k in ["award", "recognition", "honor", "prize"]):
            current_section = "awards"
            continue
        if len(line) < 80 and any(k in lower for k in ["training", "pdp", "workshop", "internship", "host program"]):
            current_section = "training"
            continue
        if len(line) < 80 and any(k in lower for k in ["talk", "lecture", "board of studies", "doctoral committee", "academic"]):
            current_section = "academics"
            continue
        if len(line) < 80 and any(k in lower for k in ["mou", "collaboration", "consultancy", "partner"]):
            current_section = "collaborations"
            continue

        # Clean bullet/numbering prefix
        cleaned = re.sub(r"^(?:\d+[.)]|\(?[a-z]\)|[-•●▪*])\s+", "", line).strip()
        if len(cleaned) < 12:
            continue

        year_match = re.search(r"\b(?:19|20)\d{2}\b", cleaned)
        year_str = year_match.group(0) if year_match else ""

        if current_section == "publications":
            sections["publications"].append({
                "title": cleaned[:220],
                "authors": "",
                "subtype": current_subtype,
                "journal": "",
                "date": year_str,
            })
        elif current_section == "projects":
            sections["projects"].append({
                "title": cleaned[:220],
                "fundingAgency": "",
                "duration": year_str,
                "amount": "",
                "status": "Completed",
                "type": "external",
                "description": cleaned,
            })
        elif current_section == "awards":
            sections["awards"].append({
                "title": cleaned[:220],
                "recipient": "",
                "organization": "",
                "date": year_str,
                "category": "faculty",
            })
        elif current_section == "training":
            sections["training"].append({
                "title": cleaned[:220],
                "role": "coordinator",
                "venue": "",
                "date": year_str,
                "description": cleaned,
            })
        elif current_section == "academics":
            sections["academics"].append({
                "title": cleaned[:220],
                "type": "talk",
                "institution": "",
                "date": year_str,
                "description": cleaned,
            })
        elif current_section == "collaborations":
            sections["collaborations"].append({
                "title": cleaned[:220],
                "type": "mou",
                "organization": "",
                "date": year_str,
                "description": cleaned,
            })

    return sections


@router.post("/parse-document")
async def parse_document(
    file: UploadFile = File(...),
    _user: User = Depends(get_current_user),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    text = _extract_text_from_file(file.filename or "document.txt", content)
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract any text from the document.")

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    source = "rule_based"
    if api_key:
        try:
            sections = _parse_with_gemini(text, api_key)
            source = "gemini"
        except Exception:
            sections = _parse_rule_based(text)
    else:
        sections = _parse_rule_based(text)

    return {
        "source": source,
        "extractedTextLength": len(text),
        "sections": sections,
    }
