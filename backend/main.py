from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from core.document_processor import DocumentProcessor
from core.rag_engine import RAGEngine
from core.nlp_analyzer import NLPAnalyzer
from core.qa_bot import QABot

app = FastAPI(title="Contract Risk Analyzer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize singletons for simplicity
doc_processor = DocumentProcessor()
rag_engine = RAGEngine(persist_directory="./chroma_db", model_name="all-MiniLM-L6-v2")
# NLP model might be big, initializing...
nlp_analyzer = NLPAnalyzer(model_name="facebook/bart-large-mnli")
qa_bot = QABot(api_key="AIzaSyD5U0oTPXyOHEAmXJTkaC_6SPNOTp06Jgw")

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    file_bytes = await file.read()
    
    # Split text into chunks based on file type
    chunks = doc_processor.process_document(file_bytes, filename=file.filename)
    
    # Store embeddings
    rag_engine.add_documents(chunks)
    
    # Perform a fast scan for risks using the zero-shot classifier
    # Filter only High and Medium risk clauses for the report
    analysis_results = []
    
    # We scan a maximum of 20 chunks to avoid very long processing times on local machines
    scan_chunks = chunks[:20] 
    
    for i, chunk in enumerate(scan_chunks):
        res = nlp_analyzer.analyze_clause(chunk)
        if res["risk_level"] in ["High", "Medium"]:
            analysis_results.append({
                "id": i,
                "text": chunk[:300] + "...",
                "risk_data": res
            })
            
    return {
        "message": "Document processed successfully.",
        "total_chunks": len(chunks),
        "risks_found": analysis_results
    }

class QueryRequest(BaseModel):
    query: str
    
@app.post("/api/query")
async def query_document(request: QueryRequest):
    # Retrieve contextual chunks related to query
    results = rag_engine.search(request.query, k=3)
    
    # Combine context to feed into generative LLM
    context = "\n---\n".join([r["content"] for r in results])
    
    if not context.strip():
        answer = "I couldn't read any text from the document. If you uploaded a scanned photo (like 'IMG_0062.pdf'), the AI cannot read its text without OCR processing."
    else:
        answer = qa_bot.generate_answer(request.query, context)
        
    # Clear sources if it's a conversational greeting bypassing the context
    if answer.startswith("Hello! I am your AI"):
        results = []

    return {
        "query": request.query,
        "answer": answer,
        "results": [
            {
                "content": r["content"],
                "score": r["score"]
            } for r in results
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
