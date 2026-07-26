import hashlib
import re
from io import BytesIO

from docx import Document
from pypdf import PdfReader


EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE_RE = re.compile(r"(\+?\d[\d\s().-]{7,}\d)")
KNOWN_SKILLS = {
    "python",
    "typescript",
    "react",
    "next.js",
    "fastapi",
    "sql",
    "postgresql",
    "redis",
    "aws",
    "docker",
    "kubernetes",
    "machine learning",
    "nlp",
    "langchain",
    "salesforce",
    "excel",
    "recruiting",
    "sourcing",
}


class ResumeParser:
    def parse(self, content: bytes, filename: str) -> tuple[str, dict, str]:
        file_name = filename.lower()
        if file_name.endswith(".pdf"):
            text = self._parse_pdf(content)
        elif file_name.endswith(".docx"):
            text = self._parse_docx(content)
        else:
            raise ValueError("Only PDF and DOCX resumes are supported")
        content_hash = hashlib.sha256(content).hexdigest()
        profile = self.extract_profile(text)
        return text, profile, content_hash

    def _parse_pdf(self, content: bytes) -> str:
        try:
            reader = PdfReader(BytesIO(content))
            return "\n".join(page.extract_text() or "" for page in reader.pages).strip()
        except Exception as e:
            raise ValueError(f"Failed to parse PDF: {str(e)}")

    def _parse_docx(self, content: bytes) -> str:
        try:
            doc = Document(BytesIO(content))
            return "\n".join(paragraph.text for paragraph in doc.paragraphs).strip()
        except Exception as e:
            raise ValueError(f"Failed to parse DOCX: {str(e)}")

    def extract_profile(self, text: str) -> dict:
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        email = EMAIL_RE.search(text)
        phone = PHONE_RE.search(text)
        lowered = text.lower()
        skills = sorted({skill for skill in KNOWN_SKILLS if skill in lowered})
        years = self._estimate_years(text)
        return {
            "name": lines[0] if lines else "Unknown Candidate",
            "email": email.group(0) if email else None,
            "phone": phone.group(0) if phone else None,
            "skills": skills,
            "experience_years": years,
            "education": self._lines_after_heading(lines, "education"),
            "certifications": self._lines_after_heading(lines, "certifications"),
            "projects": self._lines_after_heading(lines, "projects"),
            "languages": self._lines_after_heading(lines, "languages"),
        }

    def _estimate_years(self, text: str) -> float:
        matches = re.findall(r"(\d+(?:\.\d+)?)\+?\s+years?", text.lower())
        return max((float(match) for match in matches), default=0.0)

    def _lines_after_heading(self, lines: list[str], heading: str) -> list[str]:
        for index, line in enumerate(lines):
            if heading in line.lower():
                return lines[index + 1 : index + 4]
        return []

