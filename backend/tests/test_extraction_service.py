from app.services.extraction import extract_candidate_data


def test_mock_extraction_returns_required_fields() -> None:
    resume_text = """
    Jane Doe
    jane.doe@example.com
    +1 (555) 123-4567

    Skills: Python, FastAPI, PostgreSQL, React

    Experience
    Acme Corp - Senior Engineer (2021 - Present)
    """

    result = extract_candidate_data(resume_text, "jane_doe_resume.pdf")

    assert result.name
    assert str(result.email) == "jane.doe@example.com"
    assert result.phone
    assert len(result.education) >= 1
    assert len(result.skill_set) >= 1
    assert len(result.past_companies) >= 1
    assert result.summary
