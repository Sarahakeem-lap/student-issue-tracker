import glob
import os
import re
import time
import unicodedata
from collections import Counter

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

load_dotenv()

PAGES_DIR = "data/pages"
CHROMA_DIR = "chroma_db"
EMBEDDING_MODEL = os.environ["GEMINI_EMBEDDING_MODEL"]
BATCH = 40          # chunks per embedding request
PAUSE = 30          # seconds between batches (free-tier token limit)


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKC", text).replace("\ufffd", "")
    lines = [ln.strip() for ln in text.splitlines()]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()


def load_pages():
    raw = {}
    for path in sorted(glob.glob(f"{PAGES_DIR}/page_*.md")):
        page = int(re.search(r"page_(\d+)", path).group(1))
        with open(path, encoding="utf-8") as f:
            raw[page] = normalize(f.read())

    # drop the repeated page header: short lines that appear on many pages
    freq = Counter()
    for text in raw.values():
        freq.update({ln for ln in text.splitlines() if 0 < len(ln) < 120})
    common = {ln for ln, c in freq.items() if c > len(raw) * 0.3}

    docs = []
    for page, text in raw.items():
        kept = "\n".join(ln for ln in text.splitlines() if ln not in common).strip()
        if kept:
            docs.append(Document(page_content=kept, metadata={"page": page}))
    print(f"removed {len(common)} repeated header lines")
    return docs


def main():
    docs = load_pages()
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=150,
        separators=["\nمادة", "\n\n", "\n", ".", "،", " ", ""],
    )
    chunks = splitter.split_documents(docs)
    print(f"{len(docs)} pages -> {len(chunks)} chunks")

    embeddings = GoogleGenerativeAIEmbeddings(
        model=EMBEDDING_MODEL,
        google_api_key=os.environ["GEMINI_API_KEY"],
    )
    store = Chroma(
        collection_name="regulations",
        embedding_function=embeddings,
        persist_directory=CHROMA_DIR,
    )
    for i in range(0, len(chunks), BATCH):
        store.add_documents(chunks[i:i + BATCH])
        print(f"embedded {min(i + BATCH, len(chunks))}/{len(chunks)}", flush=True)
        time.sleep(PAUSE)
    print("Done. Vector store saved to", CHROMA_DIR)


if __name__ == "__main__":
    main()