import { useEffect, useState } from 'react'
import { Package, TrendingDown, TrendingUp, AlertTriangle, RefreshCw, Edit2, Save, X } from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { supabase } from '../lib/supabase'
import { RowSkeleton } from '../components/ui/Skeletons'

export default function InventoryPage({ readOnly = false }) {
  const { products, fetchProducts, loading } = useProductStore()
  const [logs, setLogs] = useState([])
  const [editId, setEditId] = useState(null)
  const [editStock, setEditStock] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchProducts(); fetchLogs() }, [])

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('inventory_logs')
      .select('*, products(name)')
      .order('timestamp', { ascending: false })
      .limit(20)
    setLogs(data || [])
  }

  const saveStock = async (productId, oldStock) => {
    const newStock = parseInt(editStock)
    if (isNaN(newStock) || newStock < 0) return setMsg('Invalid stock value')
    setSaving(true)
    const { error } = await supabase.from('products').update({ stock: newStock }).eq('id', productId)
    if (!error) {
      await supabase.from('inventory_logs').insert({
        product_id: productId, change: newStock - oldStock, note: 'Manual adjustment'
      })
      await fetchProducts(); await fetchLogs()
      setMsg('Stock updated successfully')
      setTimeout(() => setMsg(''), 3000)
    }
    setSaving(false); setEditId(null)
  }

  const lowStock = products.filter(p => p.stock <= 5)
  const outOfStock = products.filter(p => p.stock === 0)
  const totalStock = products.reduce((s, p) => s + p.stock, 0)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Inventory {readOnly && <span className="text-sm font-normal text-gray-400 ml-2">(View only)</span>}</h1>
          <p className="page-subtitle">Real-time stock levels and logs</p>
        </div>
        <button onClick={() => { fetchProducts(); fetchLogs() }} className="btn-secondary">
          <RefreshCw size={13}/> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label:'Total Products', value:products.length, color:'text-blue-600', bg:'bg-blue-50' },
          { label:'Total Stock', value:totalStock.toLocaleString(), color:'text-green-600', bg:'bg-green-50' },
          { label:'Low Stock', value:lowStock.length, color:'text-orange-600', bg:'bg-orange-50' },
          { label:'Out of Stock', value:outOfStock.length, color:'text-red-600', bg:'bg-red-50' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Low stock alerts */}
      {lowStock.length > 0 && (
        <div className="card border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={15} className="text-orange-600"/>
            <span className="text-sm font-semibold text-orange-700">Low Stock Alert ({lowStock.length} products)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map(p => (
              <span key={p.id} className={`badge border text-xs ${p.stock===0 ? 'bg-red-50 text-red-600 border-red-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                {p.name} — {p.stock===0?'Out of stock':`${p.stock} left`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Success msg */}
      {msg && (
        <div className="px-4 py-2.5 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
          <Save size={13}/>{msg}
        </div>
      )}

      {/* Products table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">All Products — Stock Levels</span>
          <span className="text-xs text-gray-400">{products.length} products</span>
        </div>
        {loading ? <RowSkeleton rows={6}/> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr><th>Product</th><th>Category</th><th>Price</th><th>Current Stock</th><th>Status</th>{!readOnly && <th>Action</th>}</tr>
              </thead>
              <tbody>
                {products.map(p => {
                  const isEditing = editId === p.id
                  const stockStatus = p.stock===0 ? {cls:'bg-red-50 text-red-600 border border-red-200',label:'Out of Stock'} :
                    p.stock<=5 ? {cls:'bg-orange-50 text-orange-600 border border-orange-200',label:'Low'} :
                    p.stock<=20 ? {cls:'bg-yellow-50 text-yellow-700 border border-yellow-200',label:'Medium'} :
                    {cls:'bg-green-50 text-green-700 border border-green-200',label:'Good'}
                  return (
                    <tr key={p.id} className="table-row">
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gray-100 overflow-hidden border border-gray-100 shrink-0">
                            {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover"/> : <Package size={13} className="text-gray-300 m-auto mt-2.5"/>}
                          </div>
                          <span className="font-medium text-gray-800 text-sm">{p.name}</span>
                        </div>
                      </td>
                      <td><span className="badge bg-gray-100 text-gray-600 border border-gray-200">{p.category}</span></td>
                      <td className="font-semibold text-gray-800">₹{p.price}</td>
                      <td>
                        {isEditing ? (
                          <input type="number" value={editStock} onChange={e=>setEditStock(e.target.value)}
                            className="input-field w-20 py-1 text-sm" min="0" autoFocus/>
                        ) : (
                          <span className={`font-bold text-base ${p.stock===0?'text-red-500':p.stock<=5?'text-orange-600':'text-gray-800'}`}>{p.stock}</span>
                        )}
                      </td>
                      <td><span className={`badge text-xs ${stockStatus.cls}`}>{stockStatus.label}</span></td>
                      {!readOnly && (
                        <td>
                          {isEditing ? (
                            <div className="flex gap-1">
                              <button onClick={()=>saveStock(p.id, p.stock)} disabled={saving}
                                className="btn-success py-1 px-2 text-xs gap-1">
                                {saving ? <div className="w-3 h-3 border-2 border-green-700 border-t-transparent rounded-full animate-spin"/> : <><Save size={11}/>Save</>}
                              </button>
                              <button onClick={()=>setEditId(null)} className="btn-ghost py-1 px-2 text-xs"><X size={11}/></button>
                            </div>
                          ) : (
                            <button onClick={()=>{ setEditId(p.id); setEditStock(p.stock.toString()) }}
                              className="btn-ghost py-1 px-2 text-xs gap-1">
                              <Edit2 size={11}/>Edit
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Logs */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200">
          <span className="text-sm font-semibold text-gray-700">Recent Inventory Changes</span>
        </div>
        {logs.length===0 ? (
          <p className="px-4 py-6 text-sm text-gray-400 text-center">No inventory changes logged yet</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {logs.map(log => (
              <div key={log.id} className="flex items-center gap-3 px-4 py-2.5">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${log.change<0?'bg-red-50':'bg-green-50'}`}>
                  {log.change<0 ? <TrendingDown size={13} className="text-red-500"/> : <TrendingUp size={13} className="text-green-500"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{log.products?.name || 'Unknown product'}</p>
                  <p className="text-xs text-gray-400">{log.note || 'Stock change'}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-sm font-bold ${log.change<0?'text-red-500':'text-green-600'}`}>
                    {log.change>0?'+':''}{log.change}
                  </p>
                  <p className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
