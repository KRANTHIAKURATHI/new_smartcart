import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Package, Tag, Check } from 'lucide-react'
import { useCartStore } from '../../store/cartStore'

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCartStore()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const discount = product.discounts?.[0]?.percentage || 0
  const finalPrice = product.price * (1 - discount / 100)
  const isOutOfStock = product.stock === 0

  const handleAdd = async (e) => {
    e.stopPropagation()
    if (isOutOfStock || adding) return
    setAdding(true); await addToCart(product.id); setAdding(false)
    setAdded(true); setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div onClick={() => navigate(`/product/${product.id}`)}
      className="card card-hover cursor-pointer group overflow-hidden">
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center"><Package size={36} className="text-gray-300" /></div>
        }
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && <span className="badge bg-primary-500 text-white text-[10px]"><Tag size={8}/>{discount}% OFF</span>}
          {isOutOfStock && <span className="badge bg-white text-gray-500 border border-gray-200 text-[10px]">Out of Stock</span>}
          {!isOutOfStock && product.stock > 0 && product.stock <= 5 && (
            <span className="badge bg-orange-50 text-orange-600 border border-orange-200 text-[10px]">Low stock</span>
          )}
        </div>
      </div>

      <div className="p-3.5">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{product.category}</p>
        <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-2.5">{product.name}</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900 text-base">₹{finalPrice.toFixed(2)}</p>
            {discount > 0 && <p className="text-gray-400 text-xs line-through">₹{product.price.toFixed(2)}</p>}
          </div>
          <button onClick={handleAdd} disabled={isOutOfStock || adding}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 active:scale-95 border ${
              added ? 'bg-green-500 text-white border-green-500' :
              isOutOfStock ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed' :
              'bg-white text-gray-600 border-gray-200 hover:bg-primary-500 hover:text-white hover:border-primary-500'
            }`}>
            {adding ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              : added ? <Check size={13}/> : <ShoppingCart size={13}/>}
          </button>
        </div>
      </div>
    </div>
  )
}
