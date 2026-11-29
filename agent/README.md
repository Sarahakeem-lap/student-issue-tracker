# Student Affairs Agent

A FastAPI service that answers students' questions about the college regulations (the "lai'ha") using Retrieval-Augmented Generation (RAG). The agent answers only from the text of the regulations, cites the page numbers it used, and flags cases that require a student-affairs staff member.

This service is independent of the NestJS backend. It does not access the database. The backend sends it the student's message and receives a structured response.

## 1. How It Works

```
Student message
      |
      v
POST /chat  ->  Agent (LangChain)  ->  search_regulations tool  ->  Chroma vector store
      |                                        (top 4 relevant excerpts)
      v
Gemini model answers using only the retrieved excerpts
      |
      v
{ answer, sources (page numbers), needs_staff }
```

The work is divided into three stages:

1. **Text preparation (one time).** The regulations PDF uses a font encoding that cannot be extracted reliably as text (letters are missing or corrupted). Each page was therefore rendered as an image and transcribed by a Gemini vision model (`ocr_pages.py`). The result is stored as one Markdown file per page in `data/pages/`.
2. **Indexing (one time per machine).** `ingest.py` splits the pages into chunks, converts them to embeddings, and stores them in a local Chroma database (`chroma_db/`).
3. **Answering (at runtime).** The agent searches the index for each question, and the model replies using only the retrieved text.

## 2. Project Structure

```
agent/
  app/
    __init__.py
    main.py         API endpoints
    agent.py        Agent definition, tools, system prompt
    schemas.py      Request and response models
  data/
    pages/          Transcribed regulation pages (page_001.md ... page_091.md)
    regulations.pdf Source PDF (not committed to Git)
  chroma_db/        Vector store (generated, not committed to Git)
  ingest.py         Builds the vector store from data/pages
  ocr_pages.py      One-time PDF page transcription using Gemini (resumable)
  requirements.txt  Pinned Python dependencies
  .env.example      Template for environment variables
```

## 3. Prerequisites

- **Python 3.11 or newer** (all team members should use the same version)
- **A Gemini API key** from Google AI Studio
- **Git**

## 4. Installation

Run all commands from the `agent` directory.

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
source .venv/Scripts/activate        # Git Bash on Windows
# source .venv/bin/activate          # macOS / Linux
# .venv\Scripts\Activate.ps1         # PowerShell

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create the environment file and fill in your values
cp .env.example .env

# 4. Build the vector store (takes a few minutes, run once)
python ingest.py

# 5. Start the service
uvicorn app.main:app --reload --port 8000
```

The `(.venv)` prefix should appear in your terminal prompt. The virtual environment must be activated in every new terminal before running Python commands.

Interactive API documentation is available at `http://localhost:8000/docs`.

## 5. Environment Variables

Set these in `agent/.env`. Do not use quotes or spaces around `=`.

```
GEMINI_API_KEY=your_key_here
GEMINI_EMBEDDING_MODEL=models/gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
```

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | API key used for embeddings and chat. Never commit it. |
| `GEMINI_EMBEDDING_MODEL` | Model used to create embeddings in `ingest.py` and at query time. |
| `GEMINI_CHAT_MODEL` | Model that generates the answers. |

Model names change over time. To list the identifiers available to your key, call `client.models.list()` from the `google-genai` package and use the exact `name` values it returns. The embedding model used for `ingest.py` and for the running service must be the same.

## 6. API

### `POST /start_conversation`

Creates a conversation identifier. The caller sends it with every message so that each student has a separate conversation memory.

```json
{ "conversation_id": "53d4a355-4ad4-40ef-bad5-24c716cd803c" }
```

### `POST /chat`

Request:

```json
{
  "conversation_id": "53d4a355-4ad4-40ef-bad5-24c716cd803c",
  "message": "How many credit hours are required to graduate?"
}
```

Response:

```json
{
  "answer": "...",
  "sources": [11, 12],
  "needs_staff": false
}
```

| Field | Description |
|---|---|
| `answer` | The reply, in the language the student wrote in. |
| `sources` | Page numbers of the regulations used to produce the answer. |
| `needs_staff` | `true` when the case needs a staff member. The backend is responsible for opening a ticket. |

### `GET /health`

Returns `{"status": "ok"}`.

## 7. Agent Behavior

- The agent has two tools: `search_regulations` (retrieves the 4 most relevant excerpts) and `escalate_to_staff`.
- It must answer only from the retrieved excerpts. If the answer is not found, it says so and escalates.
- It escalates when the question concerns the student's personal case (for example, a rejected receipt or a missing grade), or when the student asks for a person.
- It does not request or repeat sensitive data such as national ID numbers.
- Temperature is set to 0 to reduce invented content.
- `needs_staff` and `sources` are derived from the tool calls made in the current turn, not from the model's text.

The system prompt is defined in `app/agent.py`.

## 8. Libraries

All versions are pinned in `requirements.txt`. Install them with `pip install -r requirements.txt`. Do not install packages individually, as LangChain changes import paths between versions.

| Library | Purpose |
|---|---|
| `fastapi`, `uvicorn` | Web framework and server |
| `pydantic` | Request and response validation |
| `python-dotenv` | Loads `.env` |
| `langchain`, `langgraph` | Agent construction and conversation memory |
| `langchain-google-genai`, `google-genai` | Gemini chat, embeddings, and vision |
| `langchain-chroma`, `chromadb` | Local vector store |
| `langchain-text-splitters` | Splits the text into chunks |
| `langchain-core` | Shared LangChain types |
| `pymupdf` | Renders PDF pages as images for transcription (`ocr_pages.py`) |

Note: `requirements.txt` was generated with `pip freeze`, so it also contains many transitive dependencies. This is expected.

## 9. Re-running the Transcription (Only If Needed)

The transcribed pages are already committed, so most team members never need this. If a page must be regenerated:

1. Place the PDF at `data/regulations.pdf`.
2. Delete the specific `data/pages/page_NNN.md` file(s).
3. Run `python ocr_pages.py`. It skips pages that already exist and can be re-run after interruptions.

Set `GEMINI_VISION_MODEL` in `.env` to a model that accepts images. Free-tier daily request limits are small, so the script resumes automatically when the quota resets.

Pages that contain mostly English course descriptions may be refused by the vision model (finish reason `RECITATION`). These were filled using plain text extraction, so Arabic course names on those pages may be distorted while course codes, credit hours, and prerequisites remain correct.

After any change to `data/pages`, rebuild the index:

```bash
rm -rf chroma_db
python ingest.py
```

Always delete `chroma_db` before re-running `ingest.py`, otherwise chunks are duplicated.

## 10. Team Conventions

- Never commit `.env`, `.venv/`, `chroma_db/`, or `data/regulations.pdf`. They are listed in `.gitignore`.
- When adding a package, update `requirements.txt` and commit it.
- Conversation memory is stored in process memory (`InMemorySaver`) and is lost when the service restarts. This is acceptable for development.
- The agent should remain stateless with respect to the database. Ticket creation, categorization storage, and notifications belong to the NestJS backend.
- All endpoints return JSON. Keep the response contract above stable, since the backend depends on it.

## 11. Troubleshooting

| Problem | Cause and solution |
|---|---|
| `ModuleNotFoundError` | The virtual environment is not activated, or dependencies were not installed. |
| `KeyError: 'GEMINI_EMBEDDING_MODEL'` (or similar) | A variable is missing from `.env`. |
| `404 NOT_FOUND` for a model | The model identifier is wrong or not available to your key. |
| `429 RESOURCE_EXHAUSTED` | Daily or per-minute quota exceeded. Wait and retry. |
| `503 UNAVAILABLE` | Temporary model overload. Retry later. |
| `500` from `/chat` | Check the traceback in the terminal running `uvicorn`. |
| Empty or wrong search results | `chroma_db` was not built, or was built with a different embedding model. Rebuild it. |
| `attribute 'conversation_id'` error | `app/schemas.py` is out of date. Pull the latest version. |