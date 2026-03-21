import { useState, useRef } from 'react'
import { Camera, FileSearch, X, AlertTriangle, Search } from 'lucide-react'
import SpeechBubble from './SpeechBubble.jsx'

export default function StepWelcome({ onStart }) {
  const [files, setFiles] = useState([])
  const [note, setNote] = useState('')
  const [disclaimer, setDisclaimer] = useState(false)
  const inputRef = useRef()

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file || files.length >= 3) return
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    const preview = isPdf ? null : URL.createObjectURL(file)
    setFiles(prev => [...prev, { raw: file, name: file.name, isPdf, preview }])
    e.target.value = null
  }

  function removeFile(idx) {
    setFiles(prev => {
      const next = [...prev]
      if (next[idx]?.preview) URL.revokeObjectURL(next[idx].preview)
      next.splice(idx, 1)
      return next
    })
  }

  function handleStart() {
    if (!disclaimer || files.length === 0) return
    onStart(files, note)
  }

  const canStart = disclaimer && files.length > 0

  return (
    <div className="py-8 space-y-7 animate-fade-in">

      {/* Title */}
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight">
          Intelligence Sanzioni e Ingiunzioni
        </h2>
        <p className="text-[11px] text-slate-500 font-medium px-2 leading-relaxed italic">
          Carica foto o PDF dell'atto ricevuto. Gli agenti AI estrarranno i contenuti
          e redigeranno la tua difesa basata su diritto italiano vigente.
        </p>
      </div>

      {/* Upload area */}
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
            Documenti (max 3)
          </label>
          <SpeechBubble
            id="upload_docs"
            text="Fotografa l'atto ricevuto o carica il PDF. Puoi aggiungere fino a 3 documenti."
            position="bottom"
          />
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[0, 1, 2].map(i => (
            <div key={i} className="aspect-square relative">
              {files[i] ? (
                <div className="w-full h-full p-0.5 animate-scale-in">
                  {files[i].isPdf ? (
                    <div className="w-full h-full flex flex-col items-center justify-center
                      bg-slate-900 rounded-2xl border-2 border-[#00CEC9] p-2 overflow-hidden shadow-md">
                      <FileSearch size={24} className="text-[#00CEC9]" />
                      <span className="text-[7px] font-black text-white uppercase truncate mt-1 w-full text-center px-1">
                        {files[i].name}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={files[i].preview}
                      className="w-full h-full object-cover rounded-2xl border-2 border-[#00CEC9] shadow-md"
                      alt="doc"
                    />
                  )}
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute -top-2 -right-2 bg-black text-[#00CEC9] border border-[#00CEC9]
                      rounded-full p-1.5 shadow-lg z-10"
                  >
                    <X size={11} />
                  </button>
                </div>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center
                  border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50
                  cursor-pointer hover:border-[#00CEC9] transition-all group">
                  <Camera size={22} className="text-slate-300 group-hover:text-[#00CEC9] transition-colors" />
                  <span className="text-[8px] font-bold text-slate-300 mt-1 group-hover:text-[#00CEC9] transition-colors">
                    {i === 0 ? 'Aggiungi' : '+'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFile}
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Note */}
      <div className="space-y-2 relative">
        <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-widest">
          Informazioni Complementari
        </label>
        <SpeechBubble
          id="note_field"
          text="Aggiungi qui dettagli che non compaiono nei documenti: data ricezione, contesto, accordi precedenti, ecc."
          position="bottom"
          delay={800}
        />
        <textarea
          className="w-full h-32 sm:h-40 p-4 sm:p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-xs
            outline-none focus:ring-2 focus:ring-[#00CEC9] shadow-inner resize-none
            placeholder:text-slate-300 font-medium leading-relaxed"
          placeholder="Inserisci informazioni complementari che aiutino l'agente a capire meglio la situazione..."
          value={note}
          onChange={e => setNote(e.target.value)}
        />
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50/60 border border-amber-100 p-5 rounded-[2rem] space-y-3 shadow-sm">
        <div className="flex items-center space-x-2 text-amber-800">
          <AlertTriangle size={16} />
          <span className="text-[10px] font-black uppercase tracking-wider">Protocollo di Validazione</span>
        </div>
        <p className="text-[9px] text-amber-800/80 font-medium leading-relaxed text-center">
          L'analisi è prodotta da agenti AI addestrati sul diritto italiano.
          <strong> Non sostituisce il parere di un professionista legale abilitato</strong>.
          I contenuti prodotti da Paladin hanno valore puramente informativo.
          Verifica sempre con un professionista di fiducia prima di agire.
        </p>
        <label className="flex items-center justify-center space-x-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={disclaimer}
            onChange={e => setDisclaimer(e.target.checked)}
            className="w-5 h-5 rounded text-black accent-black"
          />
          <span className="text-[10px] font-black uppercase text-amber-900 group-hover:underline">
            Ho letto e confermo
          </span>
        </label>
      </div>

      {/* CTA */}
      <button
        onClick={handleStart}
        disabled={!canStart}
        className={`w-full font-black py-5 rounded-[1.5rem] shadow-xl flex items-center justify-center
          space-x-3 transition-all active:scale-95 select-none
          ${canStart
            ? 'bg-black text-[#00CEC9] border-2 border-[#00CEC9] animate-pulse-glow'
            : 'bg-slate-100 text-slate-300 cursor-not-allowed border-2 border-transparent'
          }`}
      >
        <Search size={20} />
        <span className="text-sm tracking-widest uppercase">Analizza il Caso</span>
      </button>

      {files.length === 0 && (
        <p className="text-center text-[9px] text-slate-300 uppercase tracking-widest">
          Carica almeno un documento per continuare
        </p>
      )}
    </div>
  )
}
