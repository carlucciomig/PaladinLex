/**
 * useAnalisi — Hook per la pipeline multi-agente
 * Usa il backend diretto su porta 8002 per le SSE (evita buffering proxy Vite)
 */
import { useState, useCallback, useRef } from 'react'

// URL diretto al backend - bypassa il proxy Vite per SSE
const BACKEND = 'http://127.0.0.1:8002'

export function useAnalisi() {
  const [stato, setStato] = useState('idle')
  const [agente, setAgente] = useState(null)
  const [messaggioAgente, setMessaggioAgente] = useState('')
  const [progresso, setProgresso] = useState(0)
  const [dossier, setDossier] = useState(null)
  const [errore, setErrore] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const readerRef = useRef(null)

  const avviaAnalisi = useCallback(async (files, note) => {
    setStato('loading')
    setProgresso(0)
    setDossier(null)
    setErrore(null)
    setAgente('doc')
    setMessaggioAgente('Avvio analisi...')

    const formData = new FormData()
    formData.append('note', note || '')
    files.forEach(f => formData.append('files', f.raw, f.name))

    try {
      const response = await fetch(`${BACKEND}/api/v1/analisi`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'Errore sconosciuto' }))
        throw new Error(err.detail || `HTTP ${response.status}`)
      }

      const reader = response.body.getReader()
      readerRef.current = reader
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        buffer = lines.pop()

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const { event, data } = JSON.parse(line.slice(6))
            handleEvent(event, data)
          } catch (e) {
            console.warn('SSE parse error:', e)
          }
        }
      }
    } catch (e) {
      console.error('Analisi error:', e)
      setErrore(e.message)
      setStato('error')
    }
  }, [])

  function handleEvent(event, data) {
    switch (event) {
      case 'agent_start':
      case 'agent_progress':
        setAgente(data.agent)
        setMessaggioAgente(data.message)
        setProgresso(data.progress)
        break
      case 'agent_complete':
        setProgresso(data.progress)
        setMessaggioAgente(data.message)
        break
      case 'complete':
        setProgresso(100)
        setDossier(data.dossier)
        setSessionId(data.session_id)
        setStato('complete')
        break
      case 'error':
        setErrore(data.message)
        setStato('error')
        break
    }
  }

  const reset = useCallback(() => {
    if (readerRef.current) {
      readerRef.current.cancel().catch(() => {})
      readerRef.current = null
    }
    setStato('idle')
    setAgente(null)
    setMessaggioAgente('')
    setProgresso(0)
    setDossier(null)
    setErrore(null)
    setSessionId(null)
  }, [])

  const inviaFeedback = useCallback(async (rating, testo) => {
    if (!sessionId) return
    try {
      await fetch(`${BACKEND}/api/v1/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, testo, session_id: sessionId }),
      })
    } catch (e) {
      console.warn('Feedback error:', e)
    }
  }, [sessionId])

  return {
    stato, agente, messaggioAgente, progresso,
    dossier, errore, sessionId,
    avviaAnalisi, reset, inviaFeedback,
  }
}
