import hmac
import os
import re
import uuid

from fastapi import Depends, FastAPI, Header, HTTPException

from app.agent import chatbot
from app.classify import classify_ticket
from app.extract import extract_info, mask_sensitive
from app.knowledge import remove_article, upsert_article
from app.schemas import (
    ArticleSource,
    ChatRequest,
    ChatResponse,
    ClassifyRequest,
    ClassifyResponse,
    ExtractRequest,
    ExtractResponse,
    IngestRequest,
    IngestResponse,
)

app = FastAPI(title="Student Affairs Agent")


def _text(content) -> str:
    """Gemini may return a string or a list of content blocks."""
    if isinstance(content, str):
        return content
    return "".join(
        b.get("text", "") if isinstance(b, dict) else str(b) for b in content
    )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/start_conversation")
def start_conversation():
    return {"conversation_id": str(uuid.uuid4())}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    config = {"configurable": {"thread_id": req.conversation_id}}
    result = chatbot.invoke(
                {"messages": [{"role": "user", "content": mask_sensitive(req.message)}]},
        config=config,
    )
    messages = result["messages"]

    # only look at what happened in THIS turn (after the last user message)
    last_user = max(i for i, m in enumerate(messages) if m.type == "human")
    turn = messages[last_user + 1:]

    needs_staff = any(
        tc["name"] == "escalate_to_staff"
        for m in turn
        for tc in getattr(m, "tool_calls", [])
    )
    sources = sorted({
        int(p)
        for m in turn
        if m.type == "tool" and m.name == "search_regulations"
        for p in re.findall(r"\[صفحة (\d+)\]", _text(m.content))
    })
    articles = []
    seen = set()
    for m in turn:
        if m.type == "tool" and m.name == "search_regulations":
            for aid, title in re.findall(r"\[قاعدة (\d+): ([^\]]*)\]", _text(m.content)):
                if aid not in seen:
                    seen.add(aid)
                    articles.append(ArticleSource(id=int(aid), title=title))

    return ChatResponse(
        answer=_text(messages[-1].content),
        sources=sources,
        articles=articles,
        needs_staff=needs_staff,
    )
    
@app.post("/extract", response_model=ExtractResponse)
def extract(req: ExtractRequest):
    return extract_info(req.text)

@app.post("/classify", response_model=ClassifyResponse)
def classify(req: ClassifyRequest):
    return classify_ticket(req.text)

def require_key(x_agent_key: str | None = Header(default=None)):
    expected = os.getenv("AGENT_API_KEY")
    if expected and not hmac.compare_digest(x_agent_key or "", expected):
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.post("/ingest", response_model=IngestResponse, dependencies=[Depends(require_key)])
def ingest(req: IngestRequest):
    n = upsert_article(req.article_id, req.title, req.content)
    return IngestResponse(article_id=req.article_id, chunks=n)


@app.delete("/ingest/{article_id}", dependencies=[Depends(require_key)])
def delete_ingest(article_id: int):
    remove_article(article_id)
    return {"article_id": article_id, "deleted": True}