"""
PALADIN LEX — File Processor
Gestisce la validazione e preparazione dei file caricati dall'utente.
"""
import base64
import io
import logging
import os

from fastapi import HTTPException, UploadFile

logger = logging.getLogger(__name__)

MAX_FILE_SIZE_MB = int(os.getenv("MAX_FILE_SIZE_MB", "10"))
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": "image/jpeg",
    "image/jpg": "image/jpeg",
    "image/png": "image/png",
    "image/webp": "image/webp",
    "image/gif": "image/gif",
}

ALLOWED_TYPES = {**ALLOWED_IMAGE_TYPES, "application/pdf": "application/pdf"}


async def process_upload(upload: UploadFile) -> dict:
    """
    Valida e processa un file caricato, restituendo un dict pronto per l'analisi AI.
    
    Args:
        upload: File caricato via FastAPI UploadFile
    
    Returns:
        dict con {type, data (base64), name, media_type}
    
    Raises:
        HTTPException se il file non è valido
    """
    # Validazione content type
    content_type = upload.content_type or ""
    
    # Normalizza content type (alcuni browser inviano varianti)
    if upload.filename and upload.filename.lower().endswith(".pdf"):
        content_type = "application/pdf"
    elif upload.filename and any(
        upload.filename.lower().endswith(ext) for ext in [".jpg", ".jpeg"]
    ):
        content_type = "image/jpeg"
    elif upload.filename and upload.filename.lower().endswith(".png"):
        content_type = "image/png"
    elif upload.filename and upload.filename.lower().endswith(".webp"):
        content_type = "image/webp"
    
    if content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Tipo file non supportato: {content_type}. "
                   f"Formati accettati: JPG, PNG, WEBP, PDF"
        )
    
    # Leggi il file
    content = await upload.read()
    
    # Validazione dimensione
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File troppo grande: {len(content) / 1024 / 1024:.1f}MB. "
                   f"Massimo: {MAX_FILE_SIZE_MB}MB"
        )
    
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File vuoto")
    
    # Codifica in base64
    b64_data = base64.b64encode(content).decode("utf-8")
    
    is_pdf = content_type == "application/pdf"
    
    logger.info(
        f"File processato: {upload.filename} | "
        f"Tipo: {content_type} | "
        f"Dimensione: {len(content) / 1024:.1f}KB"
    )
    
    return {
        "type": "pdf" if is_pdf else "image",
        "data": b64_data,
        "name": upload.filename or "documento",
        "media_type": content_type,
    }
