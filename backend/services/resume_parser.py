"""Resume PDF parser — extracts text from uploaded PDF files."""
import PyPDF2
import io
import re


def extract_text_from_pdf(file_path):
    """Extract all text from a PDF file, line by line."""
    text_lines = []
    try:
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    lines = page_text.split('\n')
                    text_lines.extend([line.strip() for line in lines if line.strip()])
    except Exception as e:
        print(f"[ResumeParser] Error reading PDF: {e}")
        return []
    return text_lines


def extract_text_from_bytes(file_bytes):
    """Extract text from PDF bytes (for in-memory processing)."""
    text_lines = []
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                lines = page_text.split('\n')
                text_lines.extend([line.strip() for line in lines if line.strip()])
    except Exception as e:
        print(f"[ResumeParser] Error reading PDF bytes: {e}")
        return []
    return text_lines


def get_full_text(lines):
    """Join lines to get full text."""
    return ' '.join(lines)
