#us-1 Chat Agent
from pydantic import BaseModel
from typing import Literal

class ChatRequest(BaseModel):
    conversation_id: str
    message: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[int] = []
    needs_staff: bool = False
    
#US-2 Extract id and tickets
class ExtractRequest(BaseModel):
    text: str


class ExtractResponse(BaseModel):
    national_id: str | None = None
    national_id_valid: bool = False
    national_id_found_but_invalid: bool = False
    ticket_code: str | None = None
    
    
class ClassifyRequest(BaseModel):
    text: str


class ClassifyResponse(BaseModel):
    category: Literal["Financial", "Academic", "General"]
    needs_clarification: bool = False
    clarification_question: str | None = None