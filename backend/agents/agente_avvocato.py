import json, logging
from datetime import datetime
import anthropic

logger = logging.getLogger(__name__)

S1 = """Sei il Protection Agent di Paladin Lex. Analizza il caso italiano.
Rispondi SOLO con JSON compatto, valori brevi (max 10 parole), senza markdown:
{"classificazione_caso":{"tipo":"","gravita":"","urgenza":"","indice_solidita_difesa":7},"norme_chiave":[""],"giurisprudenza":[{"rif":"","principio":""}],"vizi":[{"tipo":"","desc":"","norma":"","solidita":"alta"}],"strategia":"","procedura":[""],"oggetto":"","note_invio":""}"""

S2 = """Sei un esperto di diritto italiano. Redigi lettera formale COMPLETA di contestazione.
Struttura: intestazione mittente, data, destinatario, OGGETTO, premessa in fatto numerata, eccezioni di diritto numerate con norme e sentenze, richieste formali, avvertimento art 96 cpc, Distinti saluti, firma.
Usa dati reali. Solo testo puro. Zero JSON. Zero markdown."""

async def analizza_e_redigi(client, dati, note=""):
    logger.info(f"Protection Agent: {dati.get('natura_atto','N/A')}")
    oggi = datetime.now().strftime("%d/%m/%Y")
    ctx = (
        f"Natura:{dati.get('natura_atto')} | Ente:{dati.get('ente_mittente')} | "
        f"PEC:{dati.get('pec_mittente')} | Destinatario:{dati.get('destinatario')} | "
        f"Protocollo:{dati.get('numero_protocollo')} | Data:{dati.get('data_atto')} | "
        f"Importo:{dati.get('importo')} | Violazione:{dati.get('descrizione_violazione')} | "
        f"Norme:{','.join(dati.get('norme_citate',[]))} | "
        f"Anomalie:{' | '.join(dati.get('elementi_critici',[]))} | "
        f"Note:{note} | Oggi:{oggi}"
    )

    # PASSO 1: JSON analisi con Haiku (veloce)
    logger.info("Passo 1: analisi JSON")
    r1 = await client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1500,
        system=S1,
        messages=[{"role":"user","content":f"Analizza (rispondi SOLO JSON compatto):\n{ctx}"}]
    )
    raw = r1.content[0].text.strip()
    if "```" in raw:
        for p in raw.split("```"):
            p = p.strip().lstrip("json").strip()
            if p.startswith("{"):
                raw = p
                break
    a = json.loads(raw.strip())
    logger.info(f"Passo 1 OK solidita:{a.get('classificazione_caso',{}).get('indice_solidita_difesa','?')}/10")

    # PASSO 2: Lettera con STREAMING (evita timeout su connessioni lunghe)
    logger.info("Passo 2: lettera con streaming")
    vizi = "\n".join(f"- {v.get('tipo')}: {v.get('desc')} [{v.get('norma')}]" for v in a.get("vizi",[]))
    giuri = "\n".join(f"- {g.get('rif')}: {g.get('principio')}" for g in a.get("giurisprudenza",[]))

    lettera_chunks = []
    async with client.messages.stream(
        model="claude-sonnet-4-6",
        max_tokens=8096,
        system=S2,
        messages=[{"role":"user","content":(
            f"DATI:\n{ctx}\n\n"
            f"VIZI:\n{vizi}\n\n"
            f"GIURISPRUDENZA:\n{giuri}\n\n"
            f"STRATEGIA:{a.get('strategia','')}\n"
            f"OGGETTO:{a.get('oggetto','Contestazione')}\n\n"
            "Redigi la lettera COMPLETA fino alla firma."
        )}]
    ) as stream:
        async for text in stream.text_stream:
            lettera_chunks.append(text)

    lettera = "".join(lettera_chunks).strip()
    logger.info(f"Passo 2 OK streaming completato {len(lettera)} caratteri")

    return {
        "classificazione_caso": a.get("classificazione_caso", {}),
        "analisi_normativa": {
            "quadro_applicabile": a.get("strategia",""),
            "norme_chiave": [{"norma": n, "descrizione": ""} for n in a.get("norme_chiave",[])],
            "giurisprudenza": [{"riferimento": g.get("rif",""), "principio": g.get("principio","")} for g in a.get("giurisprudenza",[])],
        },
        "vizi_rilevati": [{"tipo": v.get("tipo",""), "descrizione": v.get("desc",""), "norma_violata": v.get("norma",""), "solidita": v.get("solidita","media")} for v in a.get("vizi",[])],
        "strategia_difensiva": {"azione_primaria": a.get("strategia",""), "azioni_secondarie": [], "timeline": "", "rischi": ""},
        "procedura_consigliata": a.get("procedura", []),
        "lettera_risposta": {
            "oggetto": a.get("oggetto","Contestazione formale"),
            "corpo": lettera,
            "note_invio": a.get("note_invio","PEC e raccomandata AR con ricevuta"),
        },
        "disclaimer": "Documento AI informativo. Non sostituisce parere professionista abilitato.",
    }
