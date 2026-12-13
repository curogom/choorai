import { useState } from 'react'
import { createRoot } from 'react-dom/client'

function App() {
  const [status, setStatus] = useState('Ready')
  async function check() {
    setStatus('Checking…')
    try {
      const response = await fetch('/api/health')
      if (!response.ok || (await response.json()).ok !== true) throw new Error()
      setStatus('API OK')
    } catch {
      setStatus('Check /api/health, then try again.')
    }
  }

  return (
    <>
      <h1>Choorai · React + Workers</h1>
      <button disabled={status === 'Checking…'} onClick={check}>Check API</button>
      <p role="status">{status}</p>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
