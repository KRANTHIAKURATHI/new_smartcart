import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShoppingCart, Zap, Package, Tag, AlertCircle, Check, Shield, Truck } from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { useCartStore } from '../store/cartStore'

export default function ProductDetailsPage() {
  const { id } = useParams(); const navigate = useNavigate()
  const { fetchProductById } = useProductStore()
  const { addToCart } = useCartStore()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(()=>{ (async()=>{ setLoading(true); setProduct(await fetchProductById(id)); setLoading(false) })() },[id])

  const disc = product?.discounts?.[0]?.percentage || 0
  const finalPrice = (product?.price||0)*(1-disc/100)
  const isOOS = product?.stock===0

  const handleAdd = async () => {
    if (!product||isOOS) return
    setAdding(true); await addToCart(product.id, qty); setAdding(false)
    setAdded(true); setTimeout(()=>setAdded(false),2500)
  }

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="skeleton aspect-square rounded-xl"/>
      <div className="flex flex-col gap-4">
        {[8,5,20,10].map((h,i)=><div key={i} className={`skeleton h-${h} rounded w-${i<2?'2/3':'full'}`}/>)}
      </div>
    </div>
  )

  if (!product) return (
    <div className="card p-12 text-center flex flex-col items-center gap-4">
      <AlertCircle size={36} className="text-gray-300"/>
      <p className="text-gray-600 font-semibold">Product not found</p>
      <button onClick={()=>navigate('/')} className="btn-secondary">Back to Shop</button>
    </div>
  )

  return (
    <div className="flex flex-col gap-5">
      <button onClick={()=>navigate(-1)} className="btn-ghost w-fit"><ArrowLeft size={14}/> Back</button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative aspect-square bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
          {product.image_url
            ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover"/>
            : <div className="w-full h-full flex items-center justify-center"><Package size={64} className="text-gray-200"/></div>
          }
          {disc>0 && <div className="absolute top-3 left-3"><span className="badge bg-primary-500 text-white"><Tag size={10}/>{disc}% OFF</span></div>}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{product.category}</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-1">{product.name}</h1>
          </div>

          <div className="flex items-end gap-3">
            <span className="text-3xl font-bold text-gray-900">₹{finalPrice.toFixed(2)}</span>
            {disc>0 && <>
              <span className="text-lg text-gray-400 line-through pb-0.5">₹{product.price.toFixed(2)}</span>
              <span className="badge bg-primary-50 text-primary-600 border border-primary-200">Save {disc}%</span>
            </>}
          </div>

          {product.description && <p className="text-sm text-gray-500 leading-relaxed">{product.description}</p>}

          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isOOS?'bg-red-400':product.stock<=5?'bg-orange-400':'bg-green-500'}`}/>
            <span className={`text-sm font-semibold ${isOOS?'text-red-500':product.stock<=5?'text-orange-600':'text-green-600'}`}>
              {isOOS?'Out of Stock':product.stock<=5?`Only ${product.stock} left`:`${product.stock} in stock`}
            </span>
          </div>

          {!isOOS && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-600">Qty</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={()=>setQty(q=>Math.max(1,q-1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-primary-500 hover:text-white transition-all border-r border-gray-200">−</button>
                <span className="w-10 text-center text-sm font-bold text-gray-800">{qty}</span>
                <button onClick={()=>setQty(q=>Math.min(product.stock,q+1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-primary-500 hover:text-white transition-all border-l border-gray-200">+</button>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={isOOS||adding} className="flex-1 btn-secondary justify-center py-3">
              {adding ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"/>
                : added ? <><Check size={15}/>Added!</>
                : <><ShoppingCart size={15}/>Add to Cart</>
              }
            </button>
            <button onClick={()=>{ addToCart(product.id,qty); navigate('/cart') }}
              disabled={isOOS} className="flex-1 btn-primary justify-center py-3">
              <Zap size={15} fill="white"/> Buy Now
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            {[{icon:<Shield size={12}/>,t:'Secure Payment'},{icon:<Truck size={12}/>,t:'Fast Delivery'}].map(({icon,t})=>(
              <div key={t} className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-500 font-medium">
                {icon}{t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
