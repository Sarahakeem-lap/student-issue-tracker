import re
import uuid

from fastapi import FastAPI

from app.agent import chatbot
from app.schemas import ChatRequest, ChatResponse, ExtractRequest, ExtractResponse,ClassifyRequest, ClassifyResponse
from app.extract import extract_info, mask_sensitive
from app.classify import classify_ticket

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

    return ChatResponse(
        answer=_text(messages[-1].content),
        sources=sources,
        needs_staff=needs_staff,
    )
    
@app.post("/extract", response_model=ExtractResponse)
def extract(req: ExtractRequest):
    return extract_info(req.text)

@app.post("/classify", response_model=ClassifyResponse)
def classify(req: ClassifyRequest):
    return classify_ticket(req.text)