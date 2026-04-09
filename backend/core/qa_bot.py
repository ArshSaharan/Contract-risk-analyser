import google.generativeai as genai

class QABot:
    def __init__(self, api_key: str):
        print("Loading Gemini API QABot generator...")
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-flash-latest')
        
    def generate_answer(self, question: str, context: str) -> str:
        # Simple heuristic to handle conversational greetings gracefully
        q_lower = question.lower().strip()
        import string
        clean_q = q_lower.translate(str.maketrans('', '', string.punctuation))
        greetings = ["hi", "hello", "hey", "greetings", "howdy", "whats up"]
        if clean_q in greetings or clean_q.startswith("how are you"):
            return "Hello! I am your AI contract assistant. What would you like to know about the uploaded document?"
            
        prompt = f"""
You are an expert AI legal assistant.
Answer the following question comprehensively and explicitly based ONLY on the provided context retrieved from the user's contract document. 
If the information to answer the question cannot be deduced from the context, explicitly state "I cannot find the answer in the document." Do not hallucinate external details.

Context:
{context}

Question: {question}
Answer:"""
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return "An error occurred while generating the answer via Gemini."
