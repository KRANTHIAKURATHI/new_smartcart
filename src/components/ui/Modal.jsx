import { useEffect } from 'react'
import { X } from 'lucide-react'
export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => { document.body.style.overflow = isOpen ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [isOpen])
  if (!isOpen) return null
  const sizes = { sm:'max-w-sm', md:'max-w-md', lg:'max-w-2xl', xl:'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div className={`relative w-full ${sizes[size]} bg-white rounded-xl border border-gray-200 animate-slide-up`}
        style={{boxShadow:'0 20px 50px rgba(0,0,0,0.15)'}} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-base">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"><X size={15}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
