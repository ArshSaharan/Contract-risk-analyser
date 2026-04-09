from transformers import pipeline

class NLPAnalyzer:
    def __init__(self, model_name="facebook/bart-large-mnli"):
        # Local zero-shot classification pipeline
        self.classifier = pipeline("zero-shot-classification", model=model_name)
        
        # Risk categories mapped from business logic
        self.candidate_labels = [
            "payment obligation", 
            "auto-renewal", 
            "unilateral termination", 
            "unlimited liability", 
            "indemnity", 
            "penalties",
            "standard operational clause"
        ]
        
    def analyze_clause(self, text: str):
        """Classifies a chunk of legal text to identify risk."""
        result = self.classifier(text, self.candidate_labels)
        
        # The labels are sorted by score in descending order
        primary_label = result['labels'][0]
        confidence = result['scores'][0]
        
        high_risk = ["unilateral termination", "unlimited liability", "indemnity", "penalties", "auto-renewal"]
        medium_risk = ["payment obligation"]
        
        if primary_label in high_risk and confidence > 0.35:
            risk_level = "High"
        elif primary_label in medium_risk and confidence > 0.35:
            risk_level = "Medium"
        else:
            risk_level = "Low"
            
        return {
            "clause_type": primary_label,
            "risk_level": risk_level,
            "confidence": round(float(confidence), 3)
        }
