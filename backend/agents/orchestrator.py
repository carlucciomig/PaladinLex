"""
PALADIN LEX — Orchestrator
Gestisce il flusso multi-agente e lo streaming degli aggiornamenti al frontend.
"""
import asyncio
import json
import logging
import os
import uuid
from typing import AsyncGenerator

import anthropic

from agents.agente_documentale import analizza_documento
from agents.agente_avvocato import analizza_e_redigi

logger = logging.getLogger(__name__)


def get_anthropic_client() -> anthropic.AsyncAnthropic:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError("ANTHROPIC_API_KEY non configurata. Aggiungi la chiave al file .env")
    return anthropic.AsyncAnthropic(api_key=api_key)


async def esegui_analisi_completa(
    files: list[dict],
    note_utente: str = "",
) -> AsyncGenerator[str, None]:
    """
    Pipeline multi-agente completa con streaming SSE degli aggiornamenti.
    
    Yields stringhe SSE nel formato: "data: {json}\n\n"
    """
    session_id = str(uuid.uuid4())[:8]
    logger.info(f"[{session_id}] Avvio analisi multi-agente")
    
    def sse_event(event_type: str, data: dict) -> str:
        """Formatta un evento SSE."""
        payload = json.dumps({"event": event_type, "data": data}, ensure_ascii=False)
        return f"data: {payload}\n\n"
    
    try:
        client = get_anthropic_client()
    except ValueError as e:
        yield sse_event("error", {"message": str(e), "code": "NO_API_KEY"})
        return
    
    # ─── FASE 1: Agente Documentale ───────────────────────────────────────────
    yield sse_event("agent_start", {
        "agent": "documentale",
        "message": "Agente Documentale: scansione e analisi del documento...",
        "progress": 5
    })
    
    await asyncio.sleep(0.1)
    
    yield sse_event("agent_progress", {
        "agent": "documentale",
        "message": "Estrazione layout, contenuti e dati strutturati...",
        "progress": 20
    })
    
    try:
        dati_documento = await analizza_documento(client, files, note_utente)
    except Exception as e:
        logger.error(f"[{session_id}] Errore Agente Documentale: {e}")
        yield sse_event("error", {
            "message": f"Errore nell'analisi del documento: {str(e)}",
            "code": "DOCUMENTALE_ERROR"
        })
        return
    
    yield sse_event("agent_complete", {
        "agent": "documentale",
        "message": "Analisi documentale completata",
        "progress": 45,
        "result": {
            "natura_atto": dati_documento.get("natura_atto"),
            "ente_mittente": dati_documento.get("ente_mittente"),
            "importo": dati_documento.get("importo"),
            "data_atto": dati_documento.get("data_atto"),
            "numero_protocollo": dati_documento.get("numero_protocollo"),
            "confidence_score": dati_documento.get("confidence_score"),
            "elementi_critici": dati_documento.get("elementi_critici", []),
        }
    })
    
    await asyncio.sleep(0.1)
    
    # ─── FASE 2: Agente Avvocato ──────────────────────────────────────────────
    yield sse_event("agent_start", {
        "agent": "avvocato",
        "message": "Agente Ricerca: verifica giurisprudenziale e normativa applicabile...",
        "progress": 55
    })
    
    await asyncio.sleep(0.1)
    
    yield sse_event("agent_progress", {
        "agent": "avvocato",
        "message": "Agente Avvocato: formulazione tattica difensiva e redazione lettera...",
        "progress": 75
    })
    
    try:
        risultato_avvocato = await analizza_e_redigi(client, dati_documento, note_utente)
    except Exception as e:
        logger.error(f"[{session_id}] Errore Agente Avvocato: {e}")
        yield sse_event("error", {
            "message": f"Errore nella formulazione della risposta legale: {str(e)}",
            "code": "AVVOCATO_ERROR"
        })
        return
    
    yield sse_event("agent_progress", {
        "agent": "avvocato",
        "message": "Redazione atto protocollato completata...",
        "progress": 92
    })
    
    await asyncio.sleep(0.1)
    
    # ─── RISULTATO FINALE ─────────────────────────────────────────────────────
    dossier_completo = {
        # Dati estratti (Agente Documentale)
        "dati_documento": {
            "natura_atto": dati_documento.get("natura_atto"),
            "ente_mittente": dati_documento.get("ente_mittente"),
            "indirizzo_mittente": dati_documento.get("indirizzo_mittente"),
            "pec_mittente": dati_documento.get("pec_mittente"),
            "destinatario": dati_documento.get("destinatario"),
            "numero_protocollo": dati_documento.get("numero_protocollo"),
            "data_atto": dati_documento.get("data_atto"),
            "data_scadenza": dati_documento.get("data_scadenza"),
            "importo": dati_documento.get("importo"),
            "descrizione_violazione": dati_documento.get("descrizione_violazione"),
            "norme_citate": dati_documento.get("norme_citate", []),
            "elementi_critici": dati_documento.get("elementi_critici", []),
            "confidence_score": dati_documento.get("confidence_score", 0),
            "note_ocr": dati_documento.get("note_ocr"),
        },
        # Analisi legale (Agente Avvocato)
        "classificazione": risultato_avvocato.get("classificazione_caso", {}),
        "analisi_normativa": risultato_avvocato.get("analisi_normativa", {}),
        "vizi_rilevati": risultato_avvocato.get("vizi_rilevati", []),
        "strategia": risultato_avvocato.get("strategia_difensiva", {}),
        "lettera": risultato_avvocato.get("lettera_risposta", {}),
        "procedura": risultato_avvocato.get("procedura_consigliata", []),
        "disclaimer": risultato_avvocato.get("disclaimer", ""),
    }
    
    yield sse_event("complete", {
        "message": "Analisi multi-agente completata",
        "progress": 100,
        "dossier": dossier_completo,
        "session_id": session_id,
    })
    
    logger.info(f"[{session_id}] Pipeline completata con successo")
