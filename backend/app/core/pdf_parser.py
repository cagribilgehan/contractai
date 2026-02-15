"""PDF parsing and text extraction service."""

import os
from pathlib import Path
from PyPDF2 import PdfReader


def extract_text_from_pdf(file_path: str | Path) -> dict:
    """
    Extract text from a PDF file.
    
    Returns:
        dict with 'text' (full text), 'pages' (list of per-page text),
        'page_count', and 'metadata'.
    """
    file_path = Path(file_path)
    if not file_path.exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")

    reader = PdfReader(str(file_path))
    pages = []
    full_text_parts = []

    for i, page in enumerate(reader.pages):
        page_text = page.extract_text() or ""
        pages.append({
            "page_number": i + 1,
            "text": page_text,
            "char_count": len(page_text),
        })
        full_text_parts.append(f"\n--- Sayfa {i + 1} ---\n{page_text}")

    full_text = "\n".join(full_text_parts)

    metadata = {}
    if reader.metadata:
        metadata = {
            "title": reader.metadata.get("/Title", ""),
            "author": reader.metadata.get("/Author", ""),
            "subject": reader.metadata.get("/Subject", ""),
            "creator": reader.metadata.get("/Creator", ""),
        }

    return {
        "text": full_text,
        "pages": pages,
        "page_count": len(reader.pages),
        "metadata": metadata,
        "file_size": os.path.getsize(file_path),
    }


def chunk_text(text: str, chunk_size: int = 1500, overlap: int = 200) -> list[dict]:
    """
    Split text into overlapping chunks for embedding.
    
    Returns list of dicts with 'text', 'start_char', 'end_char', 'chunk_index'.
    """
    chunks = []
    start = 0
    chunk_index = 0

    while start < len(text):
        end = start + chunk_size

        # Try to break at a sentence or paragraph boundary
        if end < len(text):
            # Look for paragraph break
            para_break = text.rfind("\n\n", start + chunk_size // 2, end + 100)
            if para_break > start:
                end = para_break
            else:
                # Look for sentence break
                sent_break = text.rfind(". ", start + chunk_size // 2, end + 50)
                if sent_break > start:
                    end = sent_break + 1

        chunk_text_content = text[start:end].strip()
        if chunk_text_content:
            chunks.append({
                "text": chunk_text_content,
                "start_char": start,
                "end_char": end,
                "chunk_index": chunk_index,
            })
            chunk_index += 1

        start = end - overlap if end < len(text) else len(text)

    return chunks
