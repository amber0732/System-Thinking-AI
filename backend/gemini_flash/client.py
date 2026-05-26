import os
import time
from google import genai
from google.genai.errors import APIError
from dotenv import load_dotenv
from pathlib import Path

# Find .env dynamically
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

class SystemThinkingEngine:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        
        if not api_key or "your_actual_api_key" in api_key:
            raise ValueError("Error: GEMINI_API_KEY is missing or invalid in backend/.env")
        
        self.client = genai.Client(api_key=api_key)
        self.model_name = "gemini-2.5-flash"

    def analyze_system(self, system_description: str) -> str:
        """
        Parses descriptions with built-in retry mechanisms to handle 503 errors.
        """
        system_instruction = (
            "You are an advanced System Thinking AI. Your task is to break down complex phenomena "
            "into systemic components: Archetypes, Feedback Loops, Leverage Points, and Interconnected Nodes."
        )
        
        prompt = f"Analyze the following architecture or scenario:\n\n{system_description}"
        
        max_retries = 3
        delay = 2  # Starting delay in seconds
        
        for attempt in range(max_retries):
            try:
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                    config={"system_instruction": system_instruction}
                )
                return response.text
                
            except APIError as e:
                # If it's a temporary 503 server exhaustion error, pause and retry
                if e.code == 503 and attempt < max_retries - 1:
                    print(f"[!] Server busy (503). Retrying in {delay} seconds... (Attempt {attempt + 1}/{max_retries})")
                    time.sleep(delay)
                    delay *= 2  # Double the waiting time for the next round
                    continue
                return f"API Error: {e.message} (Status Code: {e.code})"
            except Exception as e:
                return f"Unexpected system error: {str(e)}"
