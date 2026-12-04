#us-1 Chat Agent
from pydantic import BaseModel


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