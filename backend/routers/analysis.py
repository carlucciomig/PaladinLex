"""
PALADIN LEX — Analysis Router
Endpoint per l'analisi multi-agente con streaming SSE.
"""
import json
import logging

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from agents.orchestrator import esegui_analisi_completa
from utils.file_processor import process_upload

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/analisi")
async def avvia_analisi(
    note: str = Form(default=""),
    files: list[UploadFile] = File(default=[]),
):
    """
    Endpoint principale: riceve i file dell'utente e avvia la pipeline multi-agente.
    
    Risponde con uno stream SSE (Server-Sent Events) con aggiornamenti in tempo reale.
    
    - **files**: 1-3 file (JPG, PNG, WEBP, PDF) dell'atto da analizzare
    - **note**: Note aggiuntive dell'utente (opzionale)
    """
    # Validazione input
    if not files or all(f.filename == "" for f in files):
        raise HTTPException(
            status_code=400,
            detail="Carica almeno un documento da analizzare"
        )
    
    if len(files) > 3:
        raise HTTPException(
            status_code=400,
            detail="Massimo 3 file per analisi"
        )
    
    logger.info(f"Nuova richiesta analisi: {len(files)} file, note: {bool(note)}")
    
    # Processa i file
    processed_files = []
    for upload in files:
        if upload.filename:
            processed = await process_upload(upload)
            processed_files.append(processed)
    
    if not processed_files:
        raise HTTPException(status_code=400, detail="Nessun file valido ricevuto")
    
    async def event_stream():
        async for chunk in esegui_analisi_completa(processed_files, note):
            yield chunk
    
    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.post("/feedback")
async def invia_feedback(payload: dict):
    """
    Riceve feedback dell'utente sull'analisi prodotta.
    Fase beta: logga il feedback. In produzione: salva su DB.
    """
    rating = payload.get("rating")
    testo = payload.get("testo", "")
    session_id = payload.get("session_id", "unknown")
    
    logger.info(f"Feedback [{session_id}]: rating={rating}, testo={bool(testo)}")
    
    # TODO (v1.0): salvare su database per miglioramento continuo degli agenti
    
    return {"status": "ok", "message": "Grazie per il tuo feedback!"}
