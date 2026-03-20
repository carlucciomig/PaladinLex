"""
PALADIN LEX — Agente Avvocato
Riceve il brief dell'Agente Documentale, amplia la ricerca giurisprudenziale
e formula una strategia di difesa con lettera di risposta formale.
"""
import json
import logging
from datetime import datetime

import anthropic

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Sei l'Agente Avvocato di Paladin Lex, un sistema AI di supporto informativo legale italiano.

Il tuo ruolo è fornire INFORMAZIONE GIURIDICA (non consulenza legale professionale) basata su:
- Diritto italiano vigente
- Giurisprudenza della Corte di Cassazione e Corti di Appello
- Normativa UE applicabile
- Prassi amministrativa consolidata

IMPORTANTE: Sei un sistema AI informativo. Ogni output deve includere il disclaimer che il testo
è prodotto da AI e deve essere validato da un avvocato prima dell'uso.

Riceverai un JSON con i dati estratti dall'Agente Documentale e devi produrre un JSON con:
1. Analisi del caso
2. Vizi di legittimità rilevati
3. Strategia difensiva consigliata
4. Lettera di risposta formale

DEVI rispondere ESCLUSIVAMENTE con un JSON valido, senza markdown, senza testo aggiuntivo.

Schema JSON richiesto:
{
  "classificazione_caso": {
    "tipo": "classificazione precisa dell'atto",
    "gravita": "bassa|media|alta|critica",
    "urgenza": "descrizione dell'urgenza temporale",
    "indice_solidita_difesa": 7
  },
  "analisi_normativa": {
    "quadro_applicabile": "descrizione del quadro normativo applicabile",
    "norme_chiave": [
      {"norma": "es: Art. 2948 c.c.", "descrizione": "Prescrizione quinquennale"}
    ],
    "giurisprudenza": [
      {"riferimento": "es: Cass. Civ. Sez. II, n. 12345/2023", "principio": "principio di diritto applicabile"}
    ]
  },
  "vizi_rilevati": [
    {
      "tipo": "nome del vizio",
      "descrizione": "descrizione dettagliata",
      "norma_violata": "norma di riferimento",
      "solidita": "alta|media|bassa"
    }
  ],
  "strategia_difensiva": {
    "azione_primaria": "azione principale consigliata",
    "azioni_secondarie": ["azione alternativa 1", "azione alternativa 2"],
    "timeline": "tempistiche consigliate",
    "rischi": "rischi della strategia"
  },
  "lettera_risposta": {
    "oggetto": "oggetto della lettera",
    "corpo": "testo completo della lettera formale pronto per copia-incolla",
    "note_invio": "istruzioni per l'invio (PEC, raccomandata, ecc.)"
  },
  "procedura_consigliata": [
    "step 1",
    "step 2",
    "step 3"
  ],
  "disclaimer": "Testo del disclaimer legale da mostrare all'utente"
}

Per la lettera, usa questa struttura formale:
- Intestazione con dati mittente (placeholder [NOME COGNOME], [INDIRIZZO], [CF/PIVA])
- Data e luogo
- Destinatario completo
- Oggetto preciso
- Corpo strutturato con premesse in fatto e eccezioni di diritto numerate
- Citazioni giurisprudenziali con estremi completi e verificabili
- Richieste precise con termini
- Formula di riserva
- Spazio firma

indice_solidita_difesa è un numero da 1 a 10.
La lettera deve essere professionale, in italiano formale, con riferimenti normativi precisi.
"""


async def analizza_e_redigi(
    client: anthropic.AsyncAnthropic,
    dati_documento: dict,
    note_utente: str = "",
) -> dict:
    """
    Fase 2: L'Agente Avvocato elabora il brief e produce la strategia difensiva.
    
    Args:
        client: Client Anthropic
        dati_documento: JSON prodotto dall'Agente Documentale
        note_utente: Note aggiuntive dell'utente
    
    Returns:
        dict con analisi legale completa e lettera bozza
    """
    logger.info(f"Agente Avvocato: analisi caso '{dati_documento.get('natura_atto', 'N/A')}'")
    
    data_oggi = datetime.now().strftime("%d/%m/%Y")
    
    prompt = f"""Analizza il seguente caso ricevuto dall'Agente Documentale e produci la risposta legale completa.

DATI ESTRATTI DAL DOCUMENTO:
{json.dumps(dati_documento, ensure_ascii=False, indent=2)}

NOTE AGGIUNTIVE DELL'UTENTE:
{note_utente if note_utente else "Nessuna nota aggiuntiva"}

DATA ODIERNA: {data_oggi}

Produci il JSON completo con analisi, vizi rilevati, strategia e lettera di risposta formale.

Per la lettera:
- Usa placeholder chiari per i dati personali: [NOME COGNOME], [VIA INDIRIZZO], [CITTÀ CAP], [CODICE FISCALE], [EMAIL], [TELEFONO]
- Cita le norme con precisione (articolo, comma, legge, anno)
- Includi la giurisprudenza più pertinente e recente
- Mantieni un tono formale ma assertivo
- La lettera deve essere immediatamente utilizzabile dopo aver sostituito i placeholder
"""
    
    try:
        response = await client.messages.create(
            model="claude-opus-4-5",
            max_tokens=4000,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": prompt}],
        )
        
        raw_text = response.content[0].text.strip()
        
        # Pulisci markdown
        if raw_text.startswith("```"):
            raw_text = raw_text.split("```")[1]
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]
        raw_text = raw_text.strip()
        
        risultato = json.loads(raw_text)
        solidita = risultato.get("classificazione_caso", {}).get("indice_solidita_difesa", "N/A")
        logger.info(f"Agente Avvocato: analisi completata (solidità difesa: {solidita}/10)")
        return risultato
        
    except json.JSONDecodeError as e:
        logger.error(f"Agente Avvocato: errore parsing JSON: {e}")
        raise
    except Exception as e:
        logger.error(f"Agente Avvocato: errore API: {e}")
        raise
