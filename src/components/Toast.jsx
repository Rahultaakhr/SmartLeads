// src/components/Toast.jsx
import { useState, useEffect } from 'react'

let toastFn = null

export function showToast(message, type = '') {
  if (toastFn) toastFn(message, type)
}

export default function Toast() {
  const [toast, setToast] = useState({ message: '', type: '', visible: false })

  useEffect(() => {
    toastFn = (message, type) => {
      setToast({ message, type, visible: true })
      setTimeout(() => setToast(t => ({ ...t, visible: false })), 3000)
    }
  }, [])

  return (
    <div className={`toast ${toast.type} ${toast.visible ? 'show' : ''}`}>
      {toast.message}
    </div>
  )
}
