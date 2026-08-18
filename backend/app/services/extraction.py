import json
import re

from fastapi import HTTPException, status
from openai import OpenAI
from pydantic import ValidationError

from app.config import settings
from app.schemas import ExtractedCandidateData

EXTRACTION_PROMPT = """Extract structured candidate information from the resume text below.
Return valid JSON with exactly these keys:
- name (string)
- email (string)
- phone (string)
- education (array of objects with degree, university, graduation_year)
- skill_set (array of strings)
- past_companies (array of objects with name, role, duration)
- summary (string, 2-3 sentences)

Use empty strings or empty arrays when information is missing. Do not invent data.

Resume text:
"""


def _extract_email(text: str) -> str:
    match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    return match.group(0) if match else "unknown@example.com"


def _extract_phone(text: str) -> str:
    match = re.search(r"(\+?\d[\d\s().-]{7,}\d)", text)
    return match.group(0).strip() if match else ""


def _extract_name(text: str, filename: str) -> str:
    for line in text.splitlines():
        cleaned = line.strip()
        if cleaned and "@" not in cleaned and len(cleaned.split()) <= 5:
            return cleaned
    stem = filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ")
    return stem.title() or "Unknown Candidate"


def mock_extract_candidate(text: str, filename: str) -> ExtractedCandidateData:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    skills = []
    for line in lines:
        if any(keyword in line.lower() for keyword in ("skills", "technologies")):
            skills = [
                item.strip()
                for item in re.split(r"[,|]", line.split(":", 1)[-1])
                if item.strip()
            ]
            break

    if not skills:
        skills = ["Python", "FastAPI", "PostgreSQL", "React"]

    return ExtractedCandidateData(
        name=_extract_name(text, filename),
        email=_extract_email(text),
        phone=_extract_phone(text),
        education=[
            {
                "degree": "Bachelor of Science",
                "university": "State University",
                "graduation_year": "2020",
            }
        ],
        skill_set=skills[:10],
        past_companies=[
            {
                "name": "Example Corp",
                "role": "Software Engineer",
                "duration": "2021 - Present",
            }
        ],
        summary=" ".join(lines[:3])[:500] if lines else "Experienced professional.",
    )


def openai_extract_candidate(text: str) -> ExtractedCandidateData:
    client = OpenAI(api_key=settings.openai_api_key)
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": "You extract resume data into strict JSON for recruiting systems.",
                },
                {"role": "user", "content": EXTRACTION_PROMPT + text[:12000]},
            ],
            temperature=0,
        )
        raw = response.choices[0].message.content or "{}"
        data = json.loads(raw)
        return ExtractedCandidateData.model_validate(data)
    except ValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"LLM returned invalid candidate data: {exc}",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"OpenAI extraction failed: {exc}",
        ) from exc


def extract_candidate_data(text: str, filename: str) -> ExtractedCandidateData:
    if settings.use_mock_llm or not settings.openai_api_key:
        return mock_extract_candidate(text, filename)
    return openai_extract_candidate(text)
