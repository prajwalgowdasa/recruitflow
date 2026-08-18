from tests.conftest import make_pdf_bytes


def test_upload_requires_auth(client) -> None:
    pdf_bytes = make_pdf_bytes("ignored")
    response = client.post(
        "/candidates/upload",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 401


def test_upload_with_mock_llm(client, auth_headers, monkeypatch) -> None:
    resume_text = """
    Alex Smith
    alex.smith@example.com
    +1 555-987-6543
    Skills: Python, SQL, Docker
    """

    monkeypatch.setattr(
        "app.routers.candidates.extract_text_from_pdf",
        lambda _content: resume_text,
    )

    pdf_bytes = make_pdf_bytes(resume_text)
    response = client.post(
        "/candidates/upload",
        headers=auth_headers,
        files={"file": ("alex_smith.pdf", pdf_bytes, "application/pdf")},
    )

    assert response.status_code == 201
    data = response.json()
    assert data["name"]
    assert data["email"] == "alex.smith@example.com"
    assert data["original_filename"] == "alex_smith.pdf"
    assert isinstance(data["education"], list)
    assert isinstance(data["skill_set"], list)
    assert isinstance(data["past_companies"], list)
    assert data["summary"]
