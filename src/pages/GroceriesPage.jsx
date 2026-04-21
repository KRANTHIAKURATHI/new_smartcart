import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Leaf, Search, ShoppingCart, Package, Tag, Check } from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { useCartStore } from '../store/cartStore'
import { ProductCardSkeleton } from '../components/ui/Skeletons'

const SUBCATS = ['All','Fruits','Dairy & Eggs','Grains & Flour','Oils & Ghee','Vegetables','Spices & Condiments','Beverages']
const KW = {
  'Fruits':['mango','fruit','banana','apple','berry','orange','grapes'],
  'Dairy & Eggs':['milk','ghee','butter','cheese','curd','paneer','egg','dairy'],
  'Grains & Flour':['rice','atta','flour','wheat','dal','lentil','chana','grain','rajma'],
  'Oils & Ghee':['oil','ghee','coconut oil','mustard oil','sunflower'],
  'Vegetables':['vegetable','veggie','onion','tomato','potato','carrot','spinach','broccoli'],
  'Spices & Condiments':['spice','masala','pepper','turmeric','cumin','ketchup','sauce','chutney','pickle'],
  'Beverages':['tea','coffee','juice','drink','honey','milk','lassi'],
}
const matchSub = (p,sub) => sub==='All' || (KW[sub]||[]).some(kw => (p.name+' '+(p.description||'')).toLowerCase().includes(kw))

function GroceryCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCartStore()
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const discount = product.discounts?.[0]?.percentage || 0
  const finalPrice = product.price * (1 - discount / 100)
  const isOutOfStock = product.stock === 0
  const handleAdd = async e => {
    e.stopPropagation(); if (isOutOfStock||adding) return
    setAdding(true); await addToCart(product.id); setAdding(false)
    setAdded(true); setTimeout(()=>setAdded(false),2000)
  }
  return (
    <div onClick={()=>navigate(`/product/${product.id}`)}
      className="card card-hover cursor-pointer group overflow-hidden">
      <div className="relative aspect-square bg-green-50 overflow-hidden">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
          : <div className="w-full h-full flex items-center justify-center"><Package size={36} className="text-gray-300"/></div>
        }
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount>0 && <span className="badge bg-primary-500 text-white text-[10px]"><Tag size={8}/>{discount}% OFF</span>}
          {isOutOfStock && <span className="badge bg-white text-gray-500 border border-gray-200 text-[10px]">Out of Stock</span>}
        </div>
        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-100 border border-green-200 flex items-center justify-center">
          <Leaf size={10} className="text-green-600"/>
        </div>
      </div>
      <div className="p-3.5">
        <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-1">{product.name}</h3>
        {product.description && <p className="text-[11px] text-gray-400 line-clamp-1 mb-2">{product.description}</p>}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900 text-base">₹{finalPrice.toFixed(2)}</p>
            {discount>0 && <p className="text-gray-400 text-xs line-through">₹{product.price.toFixed(2)}</p>}
          </div>
          <button onClick={handleAdd} disabled={isOutOfStock||adding}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all border ${
              added ? 'bg-green-500 text-white border-green-500' :
              isOutOfStock ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed' :
              'bg-white text-gray-600 border-gray-200 hover:bg-green-500 hover:text-white hover:border-green-500'
            }`}>
            {adding ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"/>
              : added ? <Check size={13}/> : <ShoppingCart size={13}/>}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function GroceriesPage() {
  const { products, fetchProducts, loading, error } = useProductStore()
  const [sub, setSub] = useState('All')
  const [search, setSearch] = useState('')
  useEffect(() => { fetchProducts() }, [])

  const groceries = useMemo(() =>
    products.filter(p => p.category==='Groceries').filter(p => matchSub(p,sub))
      .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
  , [products, sub, search])

  const total = products.filter(p => p.category==='Groceries').length

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
            <Leaf size={16} className="text-green-600"/>
          </div>
          <h1 className="text-xl font-bold text-gray-800">Groceries</h1>
          <span className="badge bg-green-50 text-green-700 border border-green-200 ml-1">{total} items</span>
        </div>
        <p className="text-sm text-gray-400">Fresh produce, staples and daily essentials</p>
      </div>

      {/* Search + subcats */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input type="text" placeholder="Search groceries…" value={search} onChange={e=>setSearch(e.target.value)}
            className="input-field pl-9 py-2"/>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUBCATS.map(s => (
            <button key={s} onClick={()=>setSub(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                sub===s ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-400 hover:text-green-700'
              }`}>{s}</button>
          ))}
        </div>
      </div>

      {!loading && !error && (
        <p className="text-xs text-gray-400 font-medium">
          {groceries.length} {groceries.length===1?'product':'products'}{sub!=='All'?` in ${sub}`:''}
        </p>
      )}

      {error ? (
        <div className="card p-10 text-center">
          <p className="text-red-500 text-sm mb-3">{error}</p>
          <button onClick={fetchProducts} className="btn-secondary">Retry</button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger">
          {Array.from({length:8}).map((_,i)=><ProductCardSkeleton key={i}/>)}
        </div>
      ) : groceries.length===0 ? (
        <div className="card p-10 text-center flex flex-col items-center gap-3">
          <Leaf size={30} className="text-gray-300"/>
          <p className="text-gray-600 font-semibold">No groceries found</p>
          <button onClick={()=>{setSub('All');setSearch('')}} className="btn-secondary">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger">
          {groceries.map(p=><GroceryCard key={p.id} product={p}/>)}
        </div>
      )}
    </div>
  )
}
