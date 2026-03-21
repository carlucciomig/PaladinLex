import { Shield, Scale, Gavel } from 'lucide-react'
import PaladinLogo from './components/PaladinLogo.jsx'
import StepWelcome  from './components/StepWelcome.jsx'
import StepAnalysis from './components/StepAnalysis.jsx'
import StepDossier  from './components/StepDossier.jsx'
import StepError    from './components/StepError.jsx'
import { useAnalisi } from './hooks/useAnalisi.js'

export default function App() {
  const {
    stato, agente, messaggioAgente, progresso,
    dossier, errore,
    avviaAnalisi, reset, inviaFeedback,
  } = useAnalisi()

  // Determina la "tab" attiva per la nav
  const navTab = stato === 'complete' ? 'dossier' : 'scudo'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-lg sm:max-w-xl md:max-w-2xl mx-auto min-h-screen bg-white shadow-2xl flex flex-col relative">

        {/* ── HEADER ── */}
        <header className="shrink-0 pt-6 sm:pt-8 pb-4 sm:pb-5 px-4 sm:px-8 flex flex-col items-center
          border-b border-slate-100 bg-white z-20">
          <PaladinLogo className="w-12 h-12 sm:w-16 sm:h-16 mb-1 sm:mb-2" />
          <h1 className="text-2xl sm:text-3xl font-black text-black uppercase tracking-tighter leading-none text-center">
            PALADIN <span className="text-[#00CEC9]">LEX</span>
          </h1>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5 text-center leading-tight">
            Difesa Attiva del Cittadino — Sistema AI Informativo
          </p>
          {/* Beta badge */}
          <span className="mt-2 text-[8px] font-black bg-[#00CEC9]/10 text-[#00CEC9]
            border border-[#00CEC9]/30 px-3 py-0.5 rounded-full uppercase tracking-widest">
            Beta
          </span>
        </header>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-28 scrollbar-none">
          {stato === 'idle'     && <StepWelcome  onStart={avviaAnalisi} />}
          {stato === 'loading'  && <StepAnalysis agente={agente} messaggio={messaggioAgente} progresso={progresso} />}
          {stato === 'complete' && <StepDossier  dossier={dossier} onReset={reset} onFeedback={inviaFeedback} />}
          {stato === 'error'    && <StepError    messaggio={errore} onReset={reset} />}
        </main>

        {/* ── BOTTOM NAV ── */}
        <nav className="shrink-0 h-20 sm:h-24 bg-white border-t border-slate-50
          flex items-center justify-around px-8 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
          {[
            { id: 'scudo',   Icon: Shield, label: 'Scudo',   onClick: () => stato !== 'idle' && reset() },
            { id: 'diritto', Icon: Scale,  label: 'Diritto', onClick: null },
            { id: 'dossier', Icon: Gavel,  label: 'Dossier', onClick: null },
          ].map(({ id, Icon, label, onClick }) => {
            const active = navTab === id
            return (
              <button
                key={id}
                onClick={onClick || undefined}
                disabled={!onClick}
                className={`flex flex-col items-center space-y-1 transition-all
                  ${onClick ? 'cursor-pointer active:scale-90' : 'cursor-default opacity-30'}
                  ${active ? 'opacity-100' : 'opacity-30'}`}
              >
                <Icon size={22} className={active ? 'text-[#00CEC9]' : 'text-slate-400'} />
                <span className={`text-[7px] font-black uppercase tracking-tighter
                  ${active ? 'text-[#00CEC9]' : 'text-slate-400'}`}>
                  {label}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
