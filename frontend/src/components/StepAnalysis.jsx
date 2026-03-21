import { Cpu, BookOpen, UserCheck } from 'lucide-react'

const AGENTS = [
  { id: 'documentale', Icon: Cpu,       label: 'Documentale' },
  { id: 'avvocato',    Icon: BookOpen,   label: 'Ricerca'  },
  { id: 'avvocato',    Icon: UserCheck,  label: 'Protection Agent' },
]

export default function StepAnalysis({ agente, messaggio, progresso }) {
  return (
    <div className="py-20 flex flex-col items-center justify-center space-y-10 text-center animate-fade-in">

      {/* Agenti */}
      <div className="flex items-center space-x-5">
        {AGENTS.map(({ id, Icon, label }, i) => {
          const isActive = agente === id || ((agente === 'avvocato' || agente === 'protection') && i >= 1)
          const isCurrent =
            (agente === 'documentale' && i === 0) ||
            ((agente === 'avvocato' || agente === 'protection') && i >= 1)
          return (
            <div key={i} className="flex flex-col items-center space-y-2">
              <div className={`p-4 rounded-full border-2 transition-all duration-500
                ${isCurrent
                  ? 'agent-active'
                  : isActive
                    ? 'border-[#00CEC9]/40 bg-[#00CEC9]/05'
                    : 'border-slate-100 opacity-25'
                }`}>
                <Icon
                  size={30}
                  className={isCurrent ? 'text-[#00CEC9]' : isActive ? 'text-[#00CEC9]/50' : 'text-slate-300'}
                />
              </div>
              <span className={`text-[8px] font-black uppercase tracking-widest
                ${isCurrent ? 'text-[#00CEC9]' : 'text-slate-300'}`}>
                {label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Messaggio */}
      <div className="space-y-3 px-6">
        <div className="flex items-center justify-center space-x-2">
          <span className="typing-dot w-2 h-2 rounded-full bg-[#00CEC9] inline-block" />
          <span className="typing-dot w-2 h-2 rounded-full bg-[#00CEC9] inline-block" />
          <span className="typing-dot w-2 h-2 rounded-full bg-[#00CEC9] inline-block" />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.15em] text-black leading-tight">
          {messaggio}
        </p>
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest italic">
          Sistema Multi-Agente Paladin Lex
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-64 space-y-2">
        <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-[#00CEC9] transition-all duration-500 rounded-full"
            style={{
              width: `${progresso}%`,
              boxShadow: '0 0 12px #00CEC9',
            }}
          />
        </div>
        <p className="text-[9px] font-black text-[#00CEC9] text-right tracking-widest">
          {Math.round(progresso)}%
        </p>
      </div>

      <p className="text-[9px] text-slate-300 uppercase tracking-widest px-8 text-center">
        L'analisi richiede 20–40 secondi. Non chiudere la pagina.
      </p>
    </div>
  )
}
