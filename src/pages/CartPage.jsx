import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, Minus, Plus, Package, CreditCard, CheckCircle, ShoppingBag } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useOrderStore } from '../store/orderStore'
import { useAuthStore } from '../store/authStore'

export default function CartPage() {
  const navigate = useNavigate()
  const { items, loading, removeFromCart, updateQuantity, clearCart, getTotal } = useCartStore()
  const { createOrder, loading: orderLoading } = useOrderStore()
  const { user } = useAuthStore()
  const [done, setDone] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const subtotal = getTotal()
  const tax = subtotal * 0.18
  const total = subtotal + tax

  const handleCheckout = async () => {
    if (!user || !items.length) return
    const { data, error } = await createOrder(user.id, items, total)
    if (!error && data) { setOrderId(data.id); await clearCart(); setDone(true) }
  }

  if (done) return (
    <div className="flex items-center justify-center min-h-[55vh]">
      <div className="card p-10 text-center max-w-sm w-full flex flex-col items-center gap-5 animate-slide-up">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle size={32} className="text-green-500"/>
        </div>
        <div>
          <h2 className="font-bold text-gray-800 text-xl">Order Placed!</h2>
          <p className="text-gray-400 text-sm mt-1">Payment successful. Your order is confirmed.</p>
        </div>
        {orderId && (
          <div className="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-xs">
            <span className="text-gray-400">Order # </span>
            <span className="text-gray-700 font-mono">{orderId.slice(0,12).toUpperCase()}</span>
          </div>
        )}
        <div className="flex gap-3 w-full">
          <button onClick={()=>navigate('/orders')} className="flex-1 btn-primary justify-center">View Orders</button>
          <button onClick={()=>navigate('/')} className="flex-1 btn-secondary justify-center">Keep Shopping</button>
        </div>
      </div>
    </div>
  )

  if (loading) return <div className="flex items-center justify-center h-40"><div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"/></div>

  if (!items.length) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="card p-12 text-center max-w-sm flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
          <ShoppingCart size={24} className="text-gray-400"/>
        </div>
        <div>
          <p className="font-semibold text-gray-800">Your cart is empty</p>
          <p className="text-gray-400 text-sm mt-1">Add products to get started</p>
        </div>
        <button onClick={()=>navigate('/')} className="btn-primary"><ShoppingBag size={15}/> Browse Products</button>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Items */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800 text-lg">Cart ({items.length})</h2>
          <button onClick={clearCart} className="btn-ghost text-red-500 hover:bg-red-50 text-xs">
            <Trash2 size={12}/> Clear all
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {items.map(item => {
            const price = item.products?.price || 0
            const disc = item.products?.discounts?.[0]?.percentage || 0
            const fp = price*(1-disc/100)
            return (
              <div key={item.id} className="card p-3.5 flex gap-3">
                <div className="w-18 h-18 w-[68px] h-[68px] bg-gray-50 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                  {item.products?.image_url
                    ? <img src={item.products.image_url} alt="" className="w-full h-full object-cover"/>
                    : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300"/></div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{item.products?.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.products?.category}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-0.5">
                      <button onClick={()=>updateQuantity(item.id,item.quantity-1)}
                        className="w-6 h-6 rounded bg-white hover:bg-primary-500 hover:text-white text-gray-600 flex items-center justify-center text-sm border border-gray-200 hover:border-primary-500 transition-all">
                        <Minus size={10}/>
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                      <button onClick={()=>updateQuantity(item.id,item.quantity+1)}
                        className="w-6 h-6 rounded bg-white hover:bg-primary-500 hover:text-white text-gray-600 flex items-center justify-center border border-gray-200 hover:border-primary-500 transition-all">
                        <Plus size={10}/>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">₹{(fp*item.quantity).toFixed(2)}</p>
                        {disc>0 && <p className="text-[10px] text-gray-400 line-through">₹{(price*item.quantity).toFixed(2)}</p>}
                      </div>
                      <button onClick={()=>removeFromCart(item.id)}
                        className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                        <Trash2 size={12}/>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="lg:w-72 shrink-0">
        <div className="card p-5 sticky top-5">
          <h3 className="font-bold text-gray-800 mb-4">Summary</h3>
          <div className="flex flex-col gap-2.5 text-sm border-b border-gray-100 pb-4 mb-4">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium text-gray-800">₹{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">GST (18%)</span><span className="font-medium text-gray-800">₹{tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className="text-green-600 font-semibold">Free</span></div>
          </div>
          <div className="flex justify-between items-center mb-5">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-bold text-gray-900 text-lg">₹{total.toFixed(2)}</span>
          </div>
          <button onClick={handleCheckout} disabled={orderLoading}
            className="btn-primary w-full justify-center py-3">
            {orderLoading
              ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Processing…</>
              : <><CreditCard size={15}/> Pay ₹{total.toFixed(2)}</>
            }
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">🔒 Simulated payment</p>
        </div>
      </div>
    </div>
  )
}
