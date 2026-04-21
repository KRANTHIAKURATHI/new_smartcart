import { useEffect, useState } from 'react'
import { Package, Clock, CheckCircle, Truck, XCircle, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react'
import { useOrderStore } from '../store/orderStore'
import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'
import { RowSkeleton } from '../components/ui/Skeletons'

const S = {
  PENDING:   {cls:'status-pending',   icon:Clock,        label:'Pending'},
  CONFIRMED: {cls:'status-confirmed', icon:CheckCircle,  label:'Confirmed'},
  SHIPPED:   {cls:'status-shipped',   icon:Truck,        label:'Shipped'},
  DELIVERED: {cls:'status-delivered', icon:Package,      label:'Delivered'},
  CANCELLED: {cls:'status-cancelled', icon:XCircle,      label:'Cancelled'},
}

function OrderRow({ order }) {
  const [open, setOpen] = useState(false)
  const s = S[order.status] || S.PENDING
  const Icon = s.icon
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors" onClick={()=>setOpen(!open)}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-800">#{order.id.slice(0,8).toUpperCase()}</span>
            <span className={s.cls}><Icon size={9}/>{s.label}</span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-bold text-gray-800 text-sm">₹{order.total_amount?.toFixed(2)}</p>
          <p className="text-xs text-gray-400">{order.order_items?.length||0} item(s)</p>
        </div>
        {open ? <ChevronUp size={15} className="text-gray-400"/> : <ChevronDown size={15} className="text-gray-400"/>}
      </div>
      {open && (
        <div className="border-t border-gray-100">
          {order.order_items?.map(item => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0">
              <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                {item.products?.image_url
                  ? <img src={item.products.image_url} alt="" className="w-full h-full object-cover"/>
                  : <div className="w-full h-full flex items-center justify-center"><Package size={13} className="text-gray-300"/></div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 font-medium truncate">{item.products?.name||'Product'}</p>
                <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{item.price?.toFixed(2)}</p>
              </div>
              <p className="text-sm font-bold text-gray-800 shrink-0">₹{(item.price*item.quantity).toFixed(2)}</p>
            </div>
          ))}
          <div className="px-4 py-2.5 bg-gray-50 flex justify-between text-sm">
            <span className="text-gray-500">Order total (incl. GST)</span>
            <span className="font-bold text-gray-800">₹{order.total_amount?.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function OrdersPage() {
  const navigate = useNavigate()
  const { orders, fetchOrders, loading } = useOrderStore()
  const { user } = useAuthStore()
  useEffect(() => { if (user) fetchOrders(user.id) }, [user?.id])
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Orders</h1>
          <p className="page-subtitle">Track your purchases in real-time</p>
        </div>
        {orders.length>0 && <span className="badge bg-gray-100 text-gray-600 border border-gray-200">{orders.length}</span>}
      </div>

      <div className="flex items-center gap-2 w-fit px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse-dot"/>
        <span className="text-xs text-blue-600 font-medium">Live updates active</span>
      </div>

      {loading ? <RowSkeleton rows={3}/> : orders.length===0 ? (
        <div className="card p-12 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
            <Package size={24} className="text-gray-400"/>
          </div>
          <div>
            <p className="font-semibold text-gray-800">No orders yet</p>
            <p className="text-gray-400 text-sm mt-1">Place an order to see it here</p>
          </div>
          <button onClick={()=>navigate('/')} className="btn-primary"><ShoppingBag size={14}/> Shop Now</button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 stagger">
          {orders.map(o => <OrderRow key={o.id} order={o}/>)}
        </div>
      )}
    </div>
  )
}
