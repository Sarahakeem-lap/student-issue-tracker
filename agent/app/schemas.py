#us-1 Chat Agent
from typing import Literal

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    conversation_id: str
    message: str

class ArticleSource(BaseModel):
    id: int
    title: str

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
    category: Literal["Financial", "Academic Registration","Technical Support",  "General Inquiry"]
    needs_clarification: bool = False
    clarification_question: str | None = None
    
    
class IngestRequest(BaseModel):
    article_id: int
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=20000)

class IngestResponse(BaseModel):
    article_id: int
    chunks: int
class ChatResponse(BaseModel):
    answer: str
    sources: list[int] = []
    needs_staff: bool = False
    articles: list[ArticleSource] = []      # admin-managed rules (new)
    
    