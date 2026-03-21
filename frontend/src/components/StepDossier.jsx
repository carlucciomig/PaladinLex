import { useState } from 'react'
import {
  ClipboardCheck, History, UserCheck, ScrollText, Copy,
  CheckCircle, AlertTriangle, ThumbsUp, ThumbsDown,
  MessageSquareShare, Lock, Trash2, RefreshCw, Zap, Users,
  ShieldAlert, Scale, AlertCircle
} from 'lucide-react'

function SoliditaBadge({ score }) {
  const color = score >= 7 ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
    : score >= 4 ? 'bg-amber-100 text-amber-800 border-amber-200'
    : 'bg-red-100 text-red-800 border-red-200'
  const label = score >= 7 ? 'Difesa Solida' : score >= 4 ? 'Difesa Discreta' : 'Difesa Fragile'
  return (
    <span className={`inline-flex items-center space-x-1 text-[9px] font-black uppercase px-3 py-1 rounded-full border ${color}`}>
      <Scale size={10} />
      <span>{label} {score}/10</span>
    </span>
  )
}

export default function StepDossier({ dossier, onReset, onFeedback }) {
  const [copied, setCopied] = useState(false)
  const [feedbackRating, setFeedbackRating] = useState(null)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackSent, setFeedbackSent] = useState(false)

  const { dati_documento, classificazione, analisi_normativa, vizi_rilevati, strategia, lettera, procedura, disclaimer } = dossier

  function copyLetter() {
    const text = lettera?.corpo || ''
    navigator.clipboard?.writeText(text).catch(() => {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    })
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  function sendFeedback() {
    if (!feedbackRating && !feedbackText) return
    onFeedback(feedbackRating, feedbackText)
    setFeedbackSent(true)
  }

  return (
    <div className="py-8 space-y-8 animate-slide-up">

      {/* ── Classificazione ── */}
      <div className="text-center space-y-2">
        <SoliditaBadge score={classificazione?.indice_solidita_difesa || 5} />
        <p className="text-[10px] text-slate-400 font-semibold">{classificazione?.urgenza}</p>
      </div>

      {/* ── Agente Documentale: dati estratti ── */}
      <section className="space-y-3">
        <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#00CEC9] flex items-center">
          <ClipboardCheck className="mr-2" size={16} /> Risultato Agente Documentale
        </h4>
        <div className="bg-slate-50 p-5 sm:p-6 rounded-[2rem] border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 shadow-sm">
          {[
            ['Natura Atto',    dati_documento?.natura_atto],
            ['Ente Mittente',  dati_documento?.ente_mittente],
            ['Protocollo',     dati_documento?.numero_protocollo],
            ['Data Atto',      dati_documento?.data_atto],
            ['Importo',        dati_documento?.importo],
            ['Scadenza',       dati_documento?.data_scadenza],
            ['PEC Ente',       dati_documento?.pec_mittente],
          ].map(([label, val]) => val ? (
            <div key={label}>
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{label}</p>
              <p className="text-[10px] font-bold text-black leading-snug">{val}</p>
            </div>
          ) : null)}

          {/* Confidence */}
          {dati_documento?.confidence_score != null && (
            <div>
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Qualità OCR</p>
              <div className="flex items-center space-x-2 mt-0.5">
                <div className="flex-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round(dati_documento.confidence_score * 100)}%`,
                      background: dati_documento.confidence_score > 0.7 ? '#00CEC9' : '#F59E0B',
                    }}
                  />
                </div>
                <span className="text-[9px] font-black text-slate-600">
                  {Math.round(dati_documento.confidence_score * 100)}%
                </span>
              </div>
            </div>
          )}

          {/* Elementi critici */}
          {dati_documento?.elementi_critici?.length > 0 && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 space-y-1">
              <p className="text-[8px] font-black text-amber-700 uppercase tracking-tighter flex items-center">
                <AlertCircle size={10} className="mr-1" /> Anomalie Rilevate
              </p>
              {dati_documento.elementi_critici.map((el, i) => (
                <p key={i} className="text-[9px] text-amber-800 font-medium leading-snug">• {el}</p>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Vizi di Legittimità ── */}
      {vizi_rilevati?.length > 0 && (
        <section className="space-y-3">
          <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#00CEC9] flex items-center">
            <History className="mr-2" size={16} /> Vizi di Legittimità Rilevati
          </h4>
          <div className="space-y-2">
            {vizi_rilevati.map((vizio, i) => (
              <div key={i} className="bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] sm:text-xs font-black text-black">{vizio.tipo}</p>
                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full
                    ${vizio.solidita === 'alta' ? 'bg-emerald-100 text-emerald-700'
                      : vizio.solidita === 'media' ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'}`}>
                    {vizio.solidita}
                  </span>
                </div>
                <p className="text-[9px] sm:text-[11px] text-slate-600 leading-snug">{vizio.descrizione}</p>
                {vizio.norma_violata && (
                  <p className="text-[8px] font-mono text-[#00CEC9]">{vizio.norma_violata}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Giurisprudenza ── */}
      {analisi_normativa?.giurisprudenza?.length > 0 && (
        <section className="space-y-3">
          <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#00CEC9] flex items-center">
            <Scale className="mr-2" size={16} /> Giurisprudenza Applicabile
          </h4>
          <div className="bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100 space-y-3">
            {analisi_normativa.giurisprudenza.map((g, i) => (
              <div key={i} className="flex items-start space-x-3">
                <CheckCircle size={12} className="text-[#00CEC9] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[9px] font-black text-black">{g.riferimento}</p>
                  <p className="text-[9px] sm:text-[11px] text-slate-600 leading-snug">{g.principio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Lettera di Risposta ── */}
      <section className="space-y-3">
        <h4 className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#00CEC9] flex items-center">
          <UserCheck className="mr-2" size={16} /> Analisi e Risposta — Protection Agent
        </h4>

        {lettera?.oggetto && (
          <div className="bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
            <p className="text-[8px] font-black text-slate-400 uppercase">Oggetto</p>
            <p className="text-[10px] font-bold text-black">{lettera.oggetto}</p>
          </div>
        )}

        <div className="bg-slate-900 p-6 sm:p-8 rounded-[2rem] text-slate-300 font-mono text-[10px]
          leading-relaxed border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3 py-2 bg-black/50 border-b border-l
            border-slate-800 rounded-bl-xl">
            <span className="text-[8px] font-black text-[#00CEC9] uppercase tracking-widest opacity-60">
              Atto Protocollato
            </span>
          </div>
          <div className="mt-4 whitespace-pre-wrap text-[10px] sm:text-xs leading-relaxed sm:leading-loose">
            {lettera?.corpo || 'Nessuna lettera generata'}
          </div>
          <button
            onClick={copyLetter}
            className={`mt-6 w-full flex items-center justify-center space-x-2 py-4 sm:py-5
              rounded-2xl font-black uppercase text-[10px] transition-all active:scale-95
              ${copied
                ? 'bg-emerald-500 text-white'
                : 'bg-[#00CEC9] text-black shadow-[0_0_20px_#00CEC940]'
              }`}
          >
            <Copy size={14} />
            <span>{copied ? '✓ Copiato negli Appunti!' : 'Copia Lettera di Risposta'}</span>
          </button>
        </div>

        {/* Note invio */}
        {lettera?.note_invio && (
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-[1.5rem] space-y-1">
            <p className="text-[8px] font-black text-blue-700 uppercase tracking-tighter">Come Inviare</p>
            <p className="text-[10px] text-blue-800 font-medium leading-snug">{lettera.note_invio}</p>
          </div>
        )}
      </section>

      {/* ── Procedura Consigliata ── */}
      {procedura?.length > 0 && (
        <section className="space-y-3">
          <div className="bg-amber-50 p-5 rounded-[2rem] border border-amber-100 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-amber-900">
              <ScrollText size={16} />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Procedura Consigliata</h4>
            </div>
            {procedura.map((step, i) => (
              <div key={i} className="flex items-start space-x-3 border-l-2 border-amber-200 pl-3 py-0.5">
                <span className="text-[10px] font-black text-amber-600 shrink-0">0{i + 1}</span>
                <p className="text-[10px] font-semibold text-amber-900 leading-snug">{step}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Disclaimer ── */}
      {disclaimer && (
        <div className="bg-red-50/50 border border-red-100 p-4 rounded-[1.5rem]">
          <div className="flex items-start space-x-2">
            <ShieldAlert size={14} className="text-red-500 shrink-0 mt-0.5" />
            <p className="text-[9px] text-red-700 font-medium leading-snug">{disclaimer}</p>
          </div>
        </div>
      )}

      {/* ── Feedback ── */}
      <section className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 space-y-5">
        <div className="text-center space-y-1">
          <h4 className="text-[10px] font-black uppercase text-black">Affinamento Consulenza AI</h4>
          <p className="text-[9px] text-slate-400 italic">Aiuta il Protection Agent a migliorare</p>
        </div>
        <div className="flex justify-center space-x-10">
          <button
            disabled={feedbackSent}
            onClick={() => setFeedbackRating('up')}
            className={`p-4 rounded-full transition-all ${feedbackRating === 'up' ? 'bg-[#00CEC9] text-black shadow-lg scale-110' : 'bg-white text-slate-300 border border-slate-100'} ${feedbackSent ? 'opacity-40' : ''}`}
          >
            <ThumbsUp size={24} />
          </button>
          <button
            disabled={feedbackSent}
            onClick={() => setFeedbackRating('down')}
            className={`p-4 rounded-full transition-all ${feedbackRating === 'down' ? 'bg-red-500 text-white shadow-lg scale-110' : 'bg-white text-slate-300 border border-slate-100'} ${feedbackSent ? 'opacity-40' : ''}`}
          >
            <ThumbsDown size={24} />
          </button>
        </div>
        {feedbackSent ? (
          <div className="w-full py-5 bg-[#00CEC9]/10 border border-[#00CEC9] rounded-2xl text-center">
            <span className="text-[10px] font-black uppercase text-[#00CEC9]">✓ Grazie per il tuo contributo!</span>
          </div>
        ) : (
          <>
            <textarea
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              className="w-full h-20 p-4 bg-white border border-slate-200 rounded-2xl text-[10px]
                outline-none focus:ring-2 focus:ring-[#00CEC9]/30 placeholder:text-slate-300 resize-none font-medium"
              placeholder="Aggiungi consigli per migliorare l'analisi futura..."
            />
            <button
              onClick={sendFeedback}
              disabled={!feedbackRating && !feedbackText}
              className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase flex items-center
                justify-center space-x-2 transition-all active:scale-95
                ${(feedbackRating || feedbackText)
                  ? 'bg-black text-[#00CEC9] border border-[#00CEC9] shadow-lg'
                  : 'bg-slate-100 text-slate-300'
                }`}
            >
              <MessageSquareShare size={14} />
              <span>Invia Feedback al Team</span>
            </button>
          </>
        )}
      </section>

      {/* ── Privacy & Azioni ── */}
      <section className="bg-red-50/40 p-6 rounded-[2.5rem] border border-red-100 space-y-4">
        <div className="text-center">
          <h4 className="text-[10px] font-black uppercase flex items-center justify-center text-red-700">
            <Lock size={12} className="mr-2" /> Protezione Privacy
          </h4>
          <p className="text-[9px] text-red-400 mt-1 leading-tight">
            I documenti caricati esistono solo in questa sessione. Vengono eliminati automaticamente alla chiusura.
          </p>
        </div>
        <div className="space-y-2">
          <button
            onClick={onReset}
            className="w-full py-4 bg-black text-[#00CEC9] border-2 border-[#00CEC9] rounded-2xl
              font-black text-[10px] uppercase flex items-center justify-center space-x-2
              shadow-lg active:scale-95 transition-all"
          >
            <History size={16} /> <span>Analizza un Altro Caso</span>
          </button>
          <button
            onClick={onReset}
            className="w-full py-4 bg-white text-red-500 border border-red-200 rounded-2xl
              font-black text-[10px] uppercase flex items-center justify-center space-x-2
              active:scale-95 transition-all"
          >
            <Trash2 size={14} /> <span>Cancella Tutto ed Esci</span>
          </button>
        </div>
      </section>

      {/* ── Marketplace Partner ── */}
      <section className="p-6 bg-gradient-to-br from-slate-900 to-black rounded-[2.5rem] text-white
        shadow-2xl border border-[#00CEC9]/20 relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-36 h-36 bg-[#00CEC9] rounded-full blur-[70px] opacity-10 animate-pulse" />
        <div className="relative">
          <h4 className="text-xs font-black uppercase text-[#00CEC9] mb-2 flex items-center">
            <Users size={16} className="mr-2" /> Marketplace Esperti — Prossimamente
          </h4>
          <p className="text-[10px] opacity-70 leading-relaxed mb-4">
            La bozza è pronta. Presto potrai connetterti con avvocati verificati del network
            Paladin Lex per validare e inviare l'atto formalmente.
          </p>
          <button className="w-full bg-[#00CEC9]/20 text-[#00CEC9] border border-[#00CEC9]/40
            font-black py-4 rounded-2xl text-[10px] uppercase cursor-not-allowed opacity-70">
            In Arrivo — v1.0
          </button>
        </div>
      </section>

      <button
        onClick={onReset}
        className="w-full py-4 text-slate-300 font-bold text-[9px] uppercase flex items-center
          justify-center hover:text-black tracking-widest transition-colors"
      >
        <RefreshCw size={12} className="mr-2" /> Nuova Consulenza
      </button>
    </div>
  )
}
