import { useEffect } from 'react'
import { Package, ShoppingBag } from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { useAuthStore } from '../store/authStore'
import ProductCard from '../components/ui/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeletons'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const { products, fetchProducts, loading, error, getFiltered, selectedCategory, categories, setCategory, searchQuery } = useProductStore()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => { fetchProducts() }, [])

  // Exclude groceries from main shop
  const shopCategories = categories.filter(c => c !== 'Groceries')
  const filtered = getFiltered().filter(p => p.category !== 'Groceries')

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Hey, {profile?.email?.split('@')[0]} 👋
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">Browse our latest products</p>
        </div>
        <button onClick={() => navigate('/groceries')}
          className="btn-secondary text-sm gap-2">
          <span>🛒</span> Groceries Section
        </button>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        {shopCategories.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
            }`}>{cat}</button>
        ))}
      </div>

      {/* Grid */}
      {error ? (
        <div className="card p-10 text-center">
          <p className="text-red-500 text-sm mb-3">{error}</p>
          <button onClick={fetchProducts} className="btn-secondary">Retry</button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger">
          {Array.from({length:8}).map((_,i) => <ProductCardSkeleton key={i}/>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
            <Package size={26} className="text-gray-400"/>
          </div>
          <p className="text-gray-700 font-semibold">No products found</p>
          <p className="text-gray-400 text-sm">{searchQuery ? `No results for "${searchQuery}"` : 'Try a different category'}</p>
          <button onClick={() => setCategory('All')} className="btn-secondary mt-1">Clear filter</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger">
          {filtered.map(p => <ProductCard key={p.id} product={p}/>)}
        </div>
      )}
    </div>
  )
}
