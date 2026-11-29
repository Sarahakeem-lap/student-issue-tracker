import os
import re
import sys
import time

import fitz  # pymupdf
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

PDF = "data/regulations.pdf"
OUT = "data/pages"
MODEL = os.environ["GEMINI_VISION_MODEL"]
BATCH = int(os.getenv("OCR_BATCH", "1"))  # pages per request
ATTEMPTS = 8

PROMPT = """You will receive one or more consecutive pages of an Arabic university regulation document. \
Each image is preceded by its page number.

For EACH page, output a line exactly like <<<PAGE n>>> (n = the page number given), followed by the \
full transcription of that page.

Rules:
- Transcribe ALL text exactly as written, in Arabic and English. Do not summarize, translate, or add anything.
- Keep article headings such as "مادة (41)" on their own line.
- Keep lists and numbering as they appear.
- Render tables as Markdown tables.
- Skip the repeated page header (faculty logo/title and page number).
- If a word is unreadable, write [غير واضح].
Output only the <<<PAGE n>>> markers and the transcribed text."""

client = genai.Client(
    api_key=os.environ["GEMINI_API_KEY"],
    http_options=types.HttpOptions(timeout=180_000),
)
os.makedirs(OUT, exist_ok=True)
doc = fitz.open(PDF)


def save_pages(batch, text):
    """Save each page's text to its own file. Returns how many were saved."""
    if len(batch) == 1:
        chunks = {batch[0]: re.sub(r"<<<PAGE \d+>>>", "", text).strip()}
    else:
        parts = re.split(r"<<<PAGE (\d+)>>>", text)
        chunks = {
            int(parts[j]): parts[j + 1].strip()
            for j in range(1, len(parts) - 1, 2)
        }
    saved = 0
    for n, t in chunks.items():
        if n in batch and t:
            with open(f"{OUT}/page_{n:03d}.md", "w", encoding="utf-8") as f:
                f.write(t)
            saved += 1
    return saved


start = int(sys.argv[1]) if len(sys.argv) > 1 else 1
end = int(sys.argv[2]) if len(sys.argv) > 2 else len(doc)

pending = [
    n for n in range(start, end + 1)
    if not os.path.exists(f"{OUT}/page_{n:03d}.md")
]
print(f"{len(pending)} pages to do, {BATCH} per request, model: {MODEL}")

for i in range(0, len(pending), BATCH):
    batch = pending[i:i + BATCH]
    contents = []
    for n in batch:
        png = doc[n - 1].get_pixmap(matrix=fitz.Matrix(2, 2)).tobytes("png")
        contents.append(f"Page {n}:")
        contents.append(types.Part.from_bytes(data=png, mime_type="image/png"))
    contents.append(PROMPT)

    print(f"processing pages {batch}...", flush=True)
    done = False
    for attempt in range(ATTEMPTS):
        try:
            r = client.models.generate_content(model=MODEL, contents=contents)
            count = save_pages(batch, r.text or "")
            if count == 0:
                raise ValueError("empty result")
            print(f"saved {count}/{len(batch)} pages")
            done = True
            break
        except Exception as e:
            msg = str(e)
            if "429" in msg or "RESOURCE_EXHAUSTED" in msg:
                print("Quota exhausted. Run this script again later; it resumes automatically.")
                sys.exit(0)
            print(f"retry pages {batch}: {msg[:200]}")
            time.sleep(15 * (attempt + 1))
    if not done:
        print(f"FAILED pages {batch}, skipping for now")
    time.sleep(3)