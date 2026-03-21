# ⚖️ PALADIN LEX

**Consulenza Legale AI — Difesa Attiva del Cittadino**

Paladin Lex è un'applicazione web che utilizza agenti AI specializzati per analizzare atti, sanzioni e ingiunzioni ricevuti dai cittadini, producendo lettere di risposta legalmente fondate.

---

## 🏗️ Architettura

```
paladin-lex/
├── backend/          # FastAPI + Agenti AI (Python)
│   ├── agents/       # Agente Documentale + Protection Agent
│   ├── routers/      # API endpoints
│   └── utils/        # File processing, OCR helpers
└── frontend/         # React + Vite + Tailwind
    └── src/
        ├── components/
        ├── hooks/
        └── utils/
```

### Agenti AI
| Agente | Ruolo |
|--------|-------|
| 🔍 **Documentale** | OCR + estrazione dati + ricerca normativa |
| 🛡️ **Protection Agent** | Analisi giurisprudenziale + redazione documento di difesa |

---

## 🚀 Setup Rapido

### Prerequisiti
- Node.js 18+
- Python 3.11+
- Una API key Anthropic ([ottienila qui](https://console.anthropic.com))

### 1. Clona il repository
```bash
git clone https://github.com/TUO-USERNAME/paladin-lex.git
cd paladin-lex
```

### 2. Configura le variabili d'ambiente
```bash
cp .env.example .env
# Modifica .env e aggiungi la tua ANTHROPIC_API_KEY
```

### 3. Avvia il Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Avvia il Frontend
```bash
cd frontend
npm install
npm run dev
```

Apri [http://localhost:5173](http://localhost:5173)

---

## 🐳 Docker (Opzionale)

```bash
docker-compose up --build
```

---

## ⚙️ Variabili d'Ambiente

| Variabile | Descrizione | Default |
|-----------|-------------|---------|
| `ANTHROPIC_API_KEY` | API key Anthropic (obbligatoria) | — |
| `MAX_FILE_SIZE_MB` | Dimensione max file caricati | `10` |
| `SESSION_TTL_SECONDS` | Durata sessione (poi i dati vengono cancellati) | `3600` |
| `CORS_ORIGINS` | Origins permessi per CORS | `http://localhost:5173` |
| `LOG_LEVEL` | Livello di logging | `INFO` |

---

## 📱 Funzionalità Beta

- ✅ Upload documenti (immagini JPG/PNG, PDF)
- ✅ Analisi AI con Claude Vision (estrazione dati OCR)
- ✅ Ricerca normativa automatica su fonti istituzionali
- ✅ Generazione lettera di risposta formale
- ✅ Strategia difensiva con citazioni giurisprudenziali
- ✅ Copia testo formattato per PEC / posta
- ✅ Cancellazione dati immediata fine sessione
- ✅ Interfaccia mobile-first

### Prossimamente (v1.0)
- 🔜 Marketplace avvocati affiliati
- 🔜 Integrazione PEC diretta
- 🔜 App React Native (Android / iOS)
- 🔜 Agente Vocale

---

## ⚠️ Disclaimer Legale

Paladin Lex produce analisi informativa basata su AI. **Il contenuto non costituisce consulenza legale professionale** ai sensi della L. 247/2012. Ogni documento prodotto deve essere validato da un Protection Agent iscritto all'Albo prima dell'invio. Paladin Lex non si assume responsabilità per l'utilizzo dei testi generati.

---

## 📄 Licenza

MIT License — vedi [LICENSE](LICENSE)

---

*Paladin Lex © 2026*
