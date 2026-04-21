import { useState, createContext, useContext, useCallback } from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const addToast = useCallback((msg, type = 'info', ms = 3000) => {
    const id = Date.now()
    setToasts(p => [...p, { id, msg, type }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), ms)
  }, [])
  return (
    <ToastCtx.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 flex flex-col gap-2 z-50 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 bg-white border border-gray-200 rounded-xl animate-slide-in-right max-w-xs"
            style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.10)' }}>
            {t.type === 'success' && <CheckCircle size={14} className="text-green-500 shrink-0" />}
            {t.type === 'error' && <XCircle size={14} className="text-red-500 shrink-0" />}
            {t.type === 'warning' && <AlertCircle size={14} className="text-orange-500 shrink-0" />}
            {t.type === 'info' && <Info size={14} className="text-blue-500 shrink-0" />}
            <p className="text-sm text-gray-700 flex-1">{t.msg}</p>
            <button onClick={() => setToasts(p => p.filter(x => x.id !== t.id))}
              className="text-gray-400 hover:text-gray-600 transition-colors">
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx
}
