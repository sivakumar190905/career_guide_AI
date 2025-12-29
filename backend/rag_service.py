import json
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

class RAGService:
    def __init__(self, knowledge_base_path="knowledge_base.json"):
        self.documents = []
        self.metadata = []
        self.load_knowledge_base(knowledge_base_path)
        self.vectorizer = TfidfVectorizer(stop_words='english')
        if self.documents:
            self.tfidf_matrix = self.vectorizer.fit_transform(self.documents)
        else:
            self.tfidf_matrix = None

    def load_knowledge_base(self, path):
        if not os.path.exists(path):
            print(f"Warning: {path} not found.")
            return
        
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            
        for item in data:
            # Combine topic and content for better retrieval
            text = f"{item['topic']}: {item['content']}"
            self.documents.append(text)
            self.metadata.append(item)

    def retrieve(self, query, top_k=3):
        if self.tfidf_matrix is None or not self.documents:
            return []
        
        query_vec = self.vectorizer.transform([query])
        similarities = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
        
        # Get top indices
        top_indices = similarities.argsort()[-top_k:][::-1]
        
        results = []
        for idx in top_indices:
            if similarities[idx] > 0.1: # Threshold to ignore completely irrelevant stuff
                results.append(self.metadata[idx])
                
        return results

    def generate_answer(self, query):
        """
        In a real Large RAG, this would call an LLM. 
        Here, we will synthesize an answer from the retrieved context.
        """
        retrieved_docs = self.retrieve(query)
        
        if not retrieved_docs:
            return {
                "answer": "I'm sorry, I couldn't find any specific information in my knowledge base regarding that. Could you please rephrase or ask about academic streams, exams, or career planning?",
                "sources": []
            }
        
        # Synthesize answer (simple concatenation for this demo)
        answer_text = "Based on my resources, here is what I found:\n\n"
        topics = []
        for doc in retrieved_docs:
            answer_text += f"- **{doc['topic']}**: {doc['content']}\n"
            topics.append(doc['topic'])
            
        return {
            "answer": answer_text,
            "sources": topics
        }

rag_service = RAGService()
