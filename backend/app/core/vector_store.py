"""Vector store operations with ChromaDB."""

import chromadb
from chromadb.config import Settings as ChromaSettings
from app.config import settings


def get_chroma_client() -> chromadb.PersistentClient:
    """Get or create ChromaDB persistent client."""
    return chromadb.PersistentClient(
        path=str(settings.CHROMA_DIR),
        settings=ChromaSettings(anonymized_telemetry=False),
    )


def get_or_create_collection(project_id: str) -> chromadb.Collection:
    """Get or create a ChromaDB collection for a project."""
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=f"project_{project_id.replace('-', '_')}",
        metadata={"hnsw:space": "cosine"},
    )


def add_documents_to_collection(
    project_id: str,
    chunks: list[dict],
    document_id: str,
    filename: str,
) -> int:
    """
    Add document chunks to the project's vector store collection.
    
    Returns number of chunks added.
    """
    collection = get_or_create_collection(project_id)

    ids = []
    documents = []
    metadatas = []

    for chunk in chunks:
        chunk_id = f"{document_id}_{chunk['chunk_index']}"
        ids.append(chunk_id)
        documents.append(chunk["text"])
        metadatas.append({
            "document_id": document_id,
            "filename": filename,
            "chunk_index": chunk["chunk_index"],
            "start_char": chunk["start_char"],
            "end_char": chunk["end_char"],
        })

    if ids:
        collection.add(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
        )

    return len(ids)


def query_collection(
    project_id: str,
    query_text: str,
    n_results: int = 10,
) -> list[dict]:
    """
    Query the project's vector store for relevant document chunks.
    
    Returns list of matching chunks with text and metadata.
    """
    collection = get_or_create_collection(project_id)

    if collection.count() == 0:
        return []

    results = collection.query(
        query_texts=[query_text],
        n_results=min(n_results, collection.count()),
    )

    matches = []
    if results and results["documents"]:
        for i, doc in enumerate(results["documents"][0]):
            matches.append({
                "text": doc,
                "metadata": results["metadatas"][0][i] if results["metadatas"] else {},
                "distance": results["distances"][0][i] if results["distances"] else None,
            })

    return matches


def delete_collection(project_id: str) -> None:
    """Delete a project's vector store collection."""
    client = get_chroma_client()
    collection_name = f"project_{project_id.replace('-', '_')}"
    try:
        client.delete_collection(collection_name)
    except Exception:
        pass  # Collection might not exist
