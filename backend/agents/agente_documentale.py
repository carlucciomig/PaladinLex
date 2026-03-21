"""
PALADIN LEX — Agente Documentale
Analizza i documenti caricati, estrae dati strutturati tramite Claude Vision,
e prepara un brief completo per il Protection Agent.
"""
import base64
import json
import logging
from typing import Optional

import anthropic

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sei l'Agente Documentale di Paladin Lex, specializzato nell'analisi forense di documenti legali italiani.

Il tuo compito è:
1. Analizzare visivamente il documento (immagine o PDF) con massima accuratezza
2. Estrarre TUTTI i dati strutturati presenti
3. Classificare la natura dell'atto
4. Identificare le norme citate nel documento
5. Preparare un brief strutturato per il Protection Agent

DEVI rispondere ESCLUSIVAMENTE con un JSON valido, senza markdown, senza testo aggiuntivo.

Schema JSON richiesto:
{
  "natura_atto": "tipo di atto (es: multa CdS, cartella esattoriale, ingiunzione di pagamento, diffida, ecc.)",
  "ente_mittente": "nome completo dell'ente/società mittente",
  "indirizzo_mittente": "indirizzo completo mittente se presente",
  "pec_mittente": "PEC del mittente se presente, altrimenti null",
  "destinatario": "nome del destinatario",
  "numero_protocollo": "numero protocollo o riferimento atto",
  "data_atto": "data dell'atto in formato DD/MM/YYYY",
  "data_scadenza": "data di scadenza o termine per ricorso se presente",
  "importo": "importo richiesto in formato numerico con valuta (es: €150,00)",
  "descrizione_violazione": "descrizione della violazione o motivazione dell'atto",
  "norme_citate": ["lista delle norme/articoli citati nel documento"],
  "autorita_ricorso": "autorità competente per il ricorso se indicata",
  "termini_ricorso": "termini temporali per il ricorso se indicati",
  "elementi_critici": ["eventuali anomalie, dati mancanti o elementi sospetti rilevati"],
  "confidence_score": 0.85,
  "note_ocr": "note sulla qualità del documento e affidabilità estrazione"
}

Se un campo non è presente nel documento, usa null.
confidence_score deve essere un numero tra 0 e 1 che indica la tua confidenza nell'estrazione.
"""


async def analizza_documento(
    client: anthropic.AsyncAnthropic,
    files: list[dict],
    note_utente: str = "",
) -> dict:
    """
    Fase 1: L'Agente Documentale analizza i file caricati e produce un brief strutturato.
    
    Args:
        client: Client Anthropic
        files: Lista di dict con {type: 'image'|'pdf', data: base64_string, name: str, media_type: str}
        note_utente: Note aggiuntive inserite dall'utente
    
    Returns:
        dict con i dati estratti e il brief per il Protection Agent
    """
    logger.info(f"Agente Documentale: analisi di {len(files)} file")
    
    # Costruisci il contenuto del messaggio
    content = []
    
    for i, file in enumerate(files):
        if file["type"] == "image":
            content.append({
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": file["media_type"],
                    "data": file["data"],
                },
            })
            content.append({
                "type": "text",
                "text": f"[Documento {i+1}: {file['name']}]"
            })
        elif file["type"] == "pdf":
            # Per PDF: usa il tipo document di Claude
            content.append({
                "type": "document",
                "source": {
                    "type": "base64",
                    "media_type": "application/pdf",
                    "data": file["data"],
                },
            })
            content.append({
                "type": "text",
                "text": f"[Documento {i+1}: {file['name']} - PDF]"
            })
    
    # Aggiungi il task di estrazione
    task_text = "Analizza attentamente i documenti sopra e produci il JSON strutturato con tutti i dati estratti."
    if note_utente:
        task_text += f"\n\nNote aggiuntive dell'utente: {note_utente}"
    
    content.append({"type": "text", "text": task_text})
    
    try:
        response = await client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=1500,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": content}],
        )
        
        raw_text = response.content[0].text.strip()
        
        # Pulisci eventuali markdown residui
        if raw_text.startswith("```"):
            raw_text = raw_text.split("```")[1]
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]
        raw_text = raw_text.strip()
        
        dati_estratti = json.loads(raw_text)
        logger.info(f"Agente Documentale: estrazione completata (confidence: {dati_estratti.get('confidence_score', 'N/A')})")
        return dati_estratti
        
    except json.JSONDecodeError as e:
        logger.error(f"Agente Documentale: errore parsing JSON: {e}")
        logger.error(f"Raw response: {raw_text[:500]}")
        # Fallback: ritorna struttura minimale
        return {
            "natura_atto": "Non determinato",
            "ente_mittente": "Non rilevato",
            "indirizzo_mittente": None,
            "pec_mittente": None,
            "destinatario": "Non rilevato",
            "numero_protocollo": None,
            "data_atto": None,
            "data_scadenza": None,
            "importo": None,
            "descrizione_violazione": "Errore nell'estrazione del documento",
            "norme_citate": [],
            "autorita_ricorso": None,
            "termini_ricorso": None,
            "elementi_critici": ["Errore nell'analisi del documento - qualità insufficiente o formato non supportato"],
            "confidence_score": 0.0,
            "note_ocr": f"Errore parsing: {str(e)}"
        }
    except Exception as e:
        logger.error(f"Agente Documentale: errore API: {e}")
        raise
