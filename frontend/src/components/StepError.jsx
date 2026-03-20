import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function StepError({ messaggio, onReset }) {
  const isApiKey = messaggio?.includes('ANTHROPIC_API_KEY') || messaggio?.includes('NO_API_KEY')

  return (
    <div className="py-20 flex flex-col items-center justify-center space-y-8 text-center animate-fade-in">
      <div className="p-6 bg-red-50 border-2 border-red-200 rounded-full">
        <AlertTriangle size={40} className="text-red-500" />
      </div>

      <div className="space-y-3 px-4">
        <h3 className="text-base font-black uppercase text-black tracking-tight">
          Analisi Interrotta
        </h3>
        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          {isApiKey
            ? 'API Key Anthropic non configurata. Aggiungi ANTHROPIC_API_KEY nel file .env del backend.'
            : (messaggio || 'Si è verificato un errore durante l\'analisi.')}
        </p>
        {isApiKey && (
          <div className="bg-slate-900 rounded-xl p-4 text-left mt-2">
            <p className="text-[9px] text-slate-400 font-mono mb-1">backend/.env</p>
            <p className="text-[10px] text-[#00CEC9] font-mono">ANTHROPIC_API_KEY=sk-ant-xxx...</p>
          </div>
        )}
      </div>

      <button
        onClick={onReset}
        className="flex items-center space-x-2 bg-black text-[#00CEC9] border border-[#00CEC9]
          px-8 py-4 rounded-2xl font-black text-[10px] uppercase active:scale-95 transition-all shadow-lg"
      >
        <RefreshCw size={14} />
        <span>Riprova</span>
      </button>
    </div>
  )
}
