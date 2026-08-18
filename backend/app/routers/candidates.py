import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Candidate
from app.schemas import CandidateResponse, NotesUpdateRequest
from app.services.extraction import extract_candidate_data
from app.services.pdf import extract_text_from_pdf

router = APIRouter(prefix="/candidates", tags=["candidates"])


def _to_response(candidate: Candidate) -> CandidateResponse:
    return CandidateResponse.model_validate(candidate)


@router.post("/upload", response_model=CandidateResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
) -> CandidateResponse:
    if file.content_type not in ("application/pdf", "application/x-pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported",
        )

    content = await file.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )

    text = extract_text_from_pdf(content)
    filename = file.filename or "resume.pdf"
    extracted = extract_candidate_data(text, filename)

    file_id = uuid.uuid4()
    safe_name = Path(filename).name
    stored_name = f"{file_id}_{safe_name}"
    file_path = settings.upload_dir / stored_name
    file_path.write_bytes(content)

    candidate = Candidate(
        id=file_id,
        name=extracted.name,
        email=str(extracted.email),
        phone=extracted.phone or None,
        summary=extracted.summary or None,
        education=[item.model_dump() for item in extracted.education],
        skill_set=extracted.skill_set,
        past_companies=[item.model_dump() for item in extracted.past_companies],
        original_filename=safe_name,
        file_path=str(file_path),
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return _to_response(candidate)


@router.get("", response_model=list[CandidateResponse])
def list_candidates(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
) -> list[CandidateResponse]:
    query = db.query(Candidate).order_by(Candidate.created_at.desc())
    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(Candidate.name.ilike(term), Candidate.email.ilike(term))
        )
    return [_to_response(candidate) for candidate in query.all()]


@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_candidate(
    candidate_id: uuid.UUID,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
) -> CandidateResponse:
    candidate = db.get(Candidate, candidate_id)
    if candidate is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    return _to_response(candidate)


@router.patch("/{candidate_id}/notes", response_model=CandidateResponse)
def update_notes(
    candidate_id: uuid.UUID,
    payload: NotesUpdateRequest,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
) -> CandidateResponse:
    candidate = db.get(Candidate, candidate_id)
    if candidate is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")

    candidate.screening_notes = payload.screening_notes
    db.commit()
    db.refresh(candidate)
    return _to_response(candidate)


@router.delete("/{candidate_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_candidate(
    candidate_id: uuid.UUID,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_user),
) -> None:
    candidate = db.get(Candidate, candidate_id)
    if candidate is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")

    file_path = Path(candidate.file_path)
    if file_path.exists():
        file_path.unlink()

    db.delete(candidate)
    db.commit()
