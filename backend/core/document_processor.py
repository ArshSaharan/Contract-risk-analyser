import fitz  # PyMuPDF
from langchain_text_splitters import RecursiveCharacterTextSplitter
from typing import List
import io

class DocumentProcessor:
    def __init__(self, chunk_size: int = 1000, chunk_overlap: int = 200):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )

    def extract_text_from_pdf(self, file_bytes: bytes) -> str:
        """Extracts text from a PDF file provided as bytes."""
        text = ""
        try:
            # Open the PDF directly from memory
            doc = fitz.open("pdf", file_bytes)
            for page in doc:
                text += page.get_text() + "\n"
        except Exception as e:
            print(f"Error extracting text from PDF: {e}")
        return text

    def extract_text_from_docx(self, file_bytes: bytes) -> str:
        try:
            import docx
            doc = docx.Document(io.BytesIO(file_bytes))
            return "\n".join([para.text for para in doc.paragraphs])
        except Exception as e:
            print(f"Error extracting text from DOCX: {e}")
            return ""

    def extract_text_from_txt(self, file_bytes: bytes) -> str:
        try:
            return file_bytes.decode('utf-8', errors='ignore')
        except Exception as e:
            return ""

    def process_document(self, file_bytes: bytes, filename: str = "") -> List[str]:
        """Extracts text and splits it into manageable chunks."""
        ext = filename.lower().split('.')[-1] if '.' in filename else ""
        
        full_text = ""
        if ext in ["docx", "doc"]:
            full_text = self.extract_text_from_docx(file_bytes)
        elif ext in ["txt", "md", "csv"]:
            full_text = self.extract_text_from_txt(file_bytes)
        else:
            full_text = self.extract_text_from_pdf(file_bytes)
            
        if not full_text.strip():
            return []
            
        chunks = self.text_splitter.split_text(full_text)
        return chunks
