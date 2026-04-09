from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
import os
from typing import List

class RAGEngine:
    def __init__(self, persist_directory: str = "./chroma_db", model_name: str = "all-MiniLM-L6-v2"):
        self.persist_directory = persist_directory
        # Use sentence-transformers embedding model
        self.embeddings = HuggingFaceEmbeddings(model_name=model_name)
        
        # Initialize chroma db
        self.vectorstore = Chroma(
            persist_directory=self.persist_directory,
            embedding_function=self.embeddings
        )

    def add_documents(self, text_chunks: List[str], metadata: List[dict] = None):
        """Adds text chunks to the vector database."""
        if not text_chunks:
            return
        
        if metadata is None:
            metadata = [{}] * len(text_chunks)
            
        self.vectorstore.add_texts(texts=text_chunks, metadatas=metadata)

    def search(self, query: str, k: int = 5) -> List[dict]:
        """Search for top k most relevant chunks."""
        results = self.vectorstore.similarity_search_with_score(query, k=k)
        
        formatted_results = []
        for doc, score in results:
            formatted_results.append({
                "content": doc.page_content,
                "metadata": doc.metadata,
                "score": float(score)
            })
        return formatted_results
