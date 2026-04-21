import { ShoppingCart } from 'lucide-react'
export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center">
          <ShoppingCart size={22} className="text-white" />
        </div>
        <p className="text-gray-500 text-sm">Loading SmartCart…</p>
      </div>
    </div>
  )
}
