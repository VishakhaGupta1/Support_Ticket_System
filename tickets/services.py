import requests
import json
from django.conf import settings
from typing import Dict, Optional


class LLMClassificationService:
    """
    Service for classifying ticket descriptions using LLM API.
    Currently configured for OpenAI, but can be adapted for other providers.
    """
    
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.base_url = "https://api.openai.com/v1/chat/completions"
    
    def classify_ticket(self, description: str) -> Optional[Dict[str, str]]:
        """
        Classify a ticket description using LLM.
        
        Args:
            description: The ticket description to classify
            
        Returns:
            Dict with suggested_category and suggested_priority, or None if classification fails
        """
        if not self.api_key:
            return None
        
        prompt = self._build_prompt(description)
        
        try:
            response = requests.post(
                self.base_url,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-3.5-turbo",
                    "messages": [
                        {"role": "system", "content": "You are a support ticket classification assistant."},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 100
                },
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                content = result['choices'][0]['message']['content'].strip()
                return self._parse_response(content)
            else:
                print(f"LLM API error: {response.status_code} - {response.text}")
                return None
                
        except requests.RequestException as e:
            print(f"LLM API request failed: {e}")
            return None
        except (KeyError, IndexError, json.JSONDecodeError) as e:
            print(f"Failed to parse LLM response: {e}")
            return None
    
    def _build_prompt(self, description: str) -> str:
        """
        Build the prompt for LLM classification.
        """
        return f"""
Please analyze the following support ticket description and suggest a category and priority.

TICKET DESCRIPTION:
{description}

CATEGORIES:
- billing: Issues related to payments, invoices, subscriptions, refunds
- technical: Technical problems, bugs, system errors, performance issues
- account: Login issues, password resets, profile management, user settings
- general: General inquiries, feedback, suggestions, other issues

PRIORITIES:
- low: Minor issues, general inquiries, non-urgent requests
- medium: Important but not critical issues, moderate impact
- high: Significant problems affecting functionality, urgent but not system-wide
- critical: System-wide outages, security issues, complete loss of functionality

Please respond in this exact format:
Category: [category]
Priority: [priority]

Example response:
Category: technical
Priority: high
"""
    
    def _parse_response(self, content: str) -> Dict[str, str]:
        """
        Parse the LLM response to extract category and priority.
        """
        lines = content.strip().split('\n')
        result = {}
        
        for line in lines:
            line = line.strip()
            if line.startswith('Category:'):
                result['suggested_category'] = line.split(':', 1)[1].strip().lower()
            elif line.startswith('Priority:'):
                result['suggested_priority'] = line.split(':', 1)[1].strip().lower()
        
        # Validate and set defaults if needed
        valid_categories = ['billing', 'technical', 'account', 'general']
        valid_priorities = ['low', 'medium', 'high', 'critical']
        
        if 'suggested_category' not in result or result['suggested_category'] not in valid_categories:
            result['suggested_category'] = 'general'
        
        if 'suggested_priority' not in result or result['suggested_priority'] not in valid_priorities:
            result['suggested_priority'] = 'medium'
        
        return result
