import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

/**
 * SpeechBubble — bolla di testo animata stile fumetto
 * Si mostra la prima volta che l'utente visita una sezione,
 * poi viene salvata come "vista" in localStorage.
 */
export default function SpeechBubble({ id, text, position = 'bottom', delay = 300 }) {
  const storageKey = `paladin_bubble_${id}`
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(storageKey)) return
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [id, delay, storageKey])

  function dismiss() {
    localStorage.setItem(storageKey, '1')
    setVisible(false)
  }

  if (!visible) return null

  const tailClass = {
    bottom: 'top-full left-6 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-amber-100',
    top:    'bottom-full left-6 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-amber-100',
    right:  'right-full top-4 border-t-8 border-b-8 border-r-8 border-t-transparent border-b-transparent border-r-amber-100',
  }[position] || ''

  return (
    <div className="absolute z-50 animate-bubble" style={{ top: position === 'bottom' ? '100%' : undefined, marginTop: position === 'bottom' ? 8 : undefined }}>
      <div className="relative bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 shadow-xl max-w-xs">
        <div className={`absolute w-0 h-0 ${tailClass}`} />
        <p className="text-[11px] font-semibold text-amber-900 leading-relaxed pr-5">{text}</p>
        <button
          onClick={dismiss}
          className="absolute top-2 right-2 text-amber-400 hover:text-amber-700 transition-colors"
          aria-label="Chiudi"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  )
}
