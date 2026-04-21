import { useEffect, useState } from 'react'
import {
  Wrench, Search, ShoppingCart, User, Package,
  Plus, Minus, Trash2, RefreshCw, CheckCircle, Users
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useProductStore } from '../store/productStore'
import { useOrderStore } from '../store/orderStore'

// ─── Customer Cart Manager ────────────────────────────────────────────────────
function CartManager() {
  const { products, fetchProducts } = useProductStore()
  const [users, setUsers] = useState([])
  const [selected, setSelected] = useState(null)
  const [cart, setCart] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [addId, setAddId] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetchProducts()
    supabase.from('users').select('*').eq('role', 'USER').order('created_at', { ascending: false })
      .then(({ data }) => setUsers(data || []))
  }, [])

  const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const loadCart = async user => {
    setSelected(user); setLoading(true)
    try {
      let { data: c } = await supabase.from('carts').select('*').eq('user_id', user.id).single()
      if (!c) {
        const { data: nc } = await supabase.from('carts').insert({ user_id: user.id }).select().single()
        c = nc
      }
      setCart(c)
      const { data } = await supabase.from('cart_items')
        .select('*, products(id,name,price,image_url,stock,discounts(percentage))')
        .eq('cart_id', c.id)
      setItems(data || [])
    } finally { setLoading(false) }
  }

  const refresh = async () => {
    if (!cart) return
    const { data } = await supabase.from('cart_items')
      .select('*, products(id,name,price,image_url,stock,discounts(percentage))')
      .eq('cart_id', cart.id)
    setItems(data || [])
  }

  const updateQty = async (itemId, qty) => {
    if (qty < 1) await supabase.from('cart_items').delete().eq('id', itemId)
    else await supabase.from('cart_items').update({ quantity: qty }).eq('id', itemId)
    await refresh()
  }

  const removeItem = async itemId => {
    await supabase.from('cart_items').delete().eq('id', itemId)
    await refresh(); notify('Item removed from cart')
  }

  const addProduct = async () => {
    if (!addId || !cart) return
    const existing = items.find(i => i.product_id === addId)
    if (existing) await supabase.from('cart_items').update({ quantity: existing.quantity + 1 }).eq('id', existing.id)
    else await supabase.from('cart_items').insert({ cart_id: cart.id, product_id: addId, quantity: 1 })
    await refresh(); setAddId(''); notify('Product added to cart')
  }

  const clearCart = async () => {
    if (!cart) return
    await supabase.from('cart_items').delete().eq('cart_id', cart.id)
    setItems([]); notify('Cart cleared')
  }

  const cartTotal = items.reduce((s, i) => {
    const price = i.products?.price || 0
    const disc = i.products?.discounts?.[0]?.percentage || 0
    return s + price * (1 - disc / 100) * i.quantity
  }, 0)

  const filtered = users.filter(u => !search || u.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Customer list */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-2">Customers ({users.length})</p>
          <div className="relative">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search email…" value={search}
              onChange={e => setSearch(e.target.value)} className="input-field pl-8 py-1.5 text-xs" />
          </div>
        </div>
        <div className="divide-y divide-gray-50 max-h-[480px] overflow-y-auto">
          {filtered.length === 0 && <p className="p-6 text-xs text-gray-400 text-center">No customers found</p>}
          {filtered.map(u => (
            <button key={u.id} onClick={() => loadCart(u)}
              className={`w-full flex items-center gap-2.5 px-4 py-3 text-left transition-colors
                ${selected?.id === u.id ? 'bg-primary-50 border-l-2 border-primary-500' : 'hover:bg-gray-50'}`}>
              <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {u.email[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{u.email}</p>
                <p className="text-[10px] text-gray-400">{new Date(u.created_at).toLocaleDateString()}</p>
              </div>
              {selected?.id === u.id && <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />}
            </button>
          ))}
        </div>
      </div>

      {/* Cart editor */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        {!selected ? (
          <div className="card p-12 flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
              <User size={24} className="text-gray-400" />
            </div>
            <p className="font-semibold text-gray-700">Select a customer</p>
            <p className="text-sm text-gray-400">Choose from the list to manage their cart</p>
          </div>
        ) : (
          <>
            {/* Customer header */}
            <div className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
                  {selected.email[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{selected.email}</p>
                  <p className="text-xs text-gray-400">{items.length} items · ₹{cartTotal.toFixed(2)} total</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={refresh} className="btn-ghost py-1.5 px-3 text-xs"><RefreshCw size={12} />Refresh</button>
                {items.length > 0 && <button onClick={clearCart} className="btn-danger py-1.5 px-3 text-xs"><Trash2 size={12} />Clear</button>}
              </div>
            </div>

            {/* Toast */}
            {toast && (
              <div className="flex items-center gap-2 px-4 py-2.5 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm animate-slide-up">
                <CheckCircle size={13} />{toast}
              </div>
            )}

            {/* Add product */}
            <div className="card p-4">
              <p className="text-sm font-semibold text-gray-700 mb-3">Add Product to Cart</p>
              <div className="flex gap-2">
                <select value={addId} onChange={e => setAddId(e.target.value)} className="input-field flex-1">
                  <option value="">Select a product…</option>
                  {products.filter(p => p.stock > 0).map(p => (
                    <option key={p.id} value={p.id}>{p.name} — ₹{p.price} ({p.stock} left)</option>
                  ))}
                </select>
                <button onClick={addProduct} disabled={!addId} className="btn-primary shrink-0">
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>

            {/* Cart contents */}
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
                <ShoppingCart size={14} className="text-gray-500" />
                <span className="text-sm font-semibold text-gray-700">Cart Contents</span>
              </div>
              {loading ? (
                <div className="p-8 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : items.length === 0 ? (
                <p className="p-8 text-center text-sm text-gray-400">Cart is empty</p>
              ) : (
                <>
                  <div className="divide-y divide-gray-50">
                    {items.map(item => {
                      const price = item.products?.price || 0
                      const disc = item.products?.discounts?.[0]?.percentage || 0
                      const fp = price * (1 - disc / 100)
                      return (
                        <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                          <div className="w-9 h-9 rounded-lg bg-gray-100 border border-gray-100 overflow-hidden shrink-0">
                            {item.products?.image_url
                              ? <img src={item.products.image_url} alt="" className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center"><Package size={13} className="text-gray-300" /></div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{item.products?.name}</p>
                            <p className="text-xs text-gray-400">₹{fp.toFixed(2)} each{disc > 0 ? ` (${disc}% off)` : ''}</p>
                          </div>
                          <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-0.5">
                            <button onClick={() => updateQty(item.id, item.quantity - 1)}
                              className="w-6 h-6 rounded flex items-center justify-center text-gray-500 hover:bg-primary-500 hover:text-white transition-all">
                              <Minus size={10} />
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-gray-800">{item.quantity}</span>
                            <button onClick={() => updateQty(item.id, item.quantity + 1)}
                              className="w-6 h-6 rounded flex items-center justify-center text-gray-500 hover:bg-primary-500 hover:text-white transition-all">
                              <Plus size={10} />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-gray-800 w-16 text-right">₹{(fp * item.quantity).toFixed(2)}</span>
                          <button onClick={() => removeItem(item.id)}
                            className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-sm text-gray-500 font-medium">Cart Total</span>
                    <span className="font-bold text-gray-900 text-base">₹{cartTotal.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ─── Staff Orders View ────────────────────────────────────────────────────────
function StaffOrders() {
  const { orders, fetchOrders, updateOrderStatus, loading } = useOrderStore()
  const [filter, setFilter] = useState('ALL')

  useEffect(() => { fetchOrders() }, [])

  const statuses = ['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
  const S = {
    PENDING: 'status-pending', CONFIRMED: 'status-confirmed',
    SHIPPED: 'status-shipped', DELIVERED: 'status-delivered', CANCELLED: 'status-cancelled'
  }
  const visible = filter === 'ALL' ? orders : orders.filter(o => o.status === filter)

  return (
    <div className="flex flex-col gap-4">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === s ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400'
            }`}>{s} {s === 'ALL' ? `(${orders.length})` : `(${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-400">No orders in this status</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr>
              </thead>
              <tbody>
                {visible.map(o => (
                  <tr key={o.id} className="table-row">
                    <td className="font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="text-xs text-gray-500 max-w-[120px] truncate">{o.user_id?.slice(0, 8)}…</td>
                    <td className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="text-sm">{o.order_items?.length || 0}</td>
                    <td className="font-semibold">₹{o.total_amount?.toFixed(2)}</td>
                    <td><span className={S[o.status] || 'status-pending'}>{o.status}</span></td>
                    <td>
                      <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)}
                        className="input-field py-1 text-xs w-32">
                        {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Staff Panel ─────────────────────────────────────────────────────────
export default function StaffPanel({ view = 'carts' }) {
  const tabs = [
    { id: 'carts', label: 'Manage Carts', icon: ShoppingCart },
    { id: 'orders', label: 'All Orders', icon: Package },
  ]

  // Allow view prop to drive active tab for sub-routes
  const [active, setActive] = useState(view)

  // Sync when view prop changes (route change)
  useEffect(() => { setActive(view) }, [view])

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="section-title">Staff Panel</h1>
        <p className="page-subtitle">Assist customers and manage orders</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border border-gray-200 rounded-lg p-0.5 w-fit gap-0.5">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActive(id)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
              active === id ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-700'
            }`}>
            <Icon size={13} />{label}
          </button>
        ))}
      </div>

      {active === 'carts' && <CartManager />}
      {active === 'orders' && <StaffOrders />}
    </div>
  )
}
