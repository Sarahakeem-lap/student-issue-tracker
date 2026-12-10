from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.agent import store

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=150,
    separators=["\n\n", "\n", ".", "،", " ", ""],
)


def remove_article(article_id: int) -> None:
    store.delete(where={"article_id": article_id})


def upsert_article(article_id: int, title: str, content: str) -> int:
    remove_article(article_id)  # replace, never duplicate
    chunks = splitter.split_text(f"{title}\n{content}")
    store.add_documents([
        Document(page_content=c, metadata={"article_id": article_id, "title": title})
        for c in chunks
    ])
    return len(chunks)