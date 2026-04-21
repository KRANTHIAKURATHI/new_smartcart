import { useEffect, useState } from 'react'
import {
  Package, Plus, Pencil, Trash2, Tag, TrendingUp, ShoppingBag,
  Users, DollarSign, AlertTriangle, Save, X, Image,
  UserPlus, UserCheck, UserX, Eye, EyeOff, Mail, Lock, Shield, RefreshCw
} from 'lucide-react'
import { useProductStore } from '../store/productStore'
import { useOrderStore } from '../store/orderStore'
import { supabase } from '../lib/supabase'
import Modal from '../components/ui/Modal'
import { RowSkeleton } from '../components/ui/Skeletons'

const CATS = ['Electronics','Clothing','Food','Books','Home','Sports','Beauty','Toys','Groceries']
const DEF_PRODUCT = { name:'', price:'', category:'', stock:'', image_url:'', description:'' }
const DEF_STAFF = { email:'', password:'', confirmPassword:'', role:'STAFF' }

// ─── Stat Card ────────────────────────────────────────────────────────────────
function Stat({ icon: Icon, label, value, sub, iconColor }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconColor}`}>
          <Icon size={17} className="text-white" />
        </div>
        <TrendingUp size={13} className="text-gray-400" />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ─── Role Badge ───────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const map = {
    ADMIN: 'bg-purple-50 text-purple-700 border-purple-200',
    STAFF: 'bg-blue-50 text-blue-700 border-blue-200',
    USER:  'bg-gray-100 text-gray-600 border-gray-200',
  }
  return (
    <span className={`badge border text-xs ${map[role] || map.USER}`}>
      {role === 'ADMIN' && <Shield size={9} />}
      {role === 'STAFF' && <UserCheck size={9} />}
      {role}
    </span>
  )
}

// ─── Team Tab ─────────────────────────────────────────────────────────────────
function TeamTab({ onAddStaff }) {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [deleting, setDeleting] = useState(null)
  const [promoting, setPromoting] = useState(null)
  const [msg, setMsg] = useState({ text:'', type:'ok' })

  const notify = (text, type='ok') => { setMsg({text,type}); setTimeout(()=>setMsg({text:'',type:'ok'}),3500) }

  const fetchMembers = async () => {
    setLoading(true)
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
    setMembers(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchMembers() }, [])

  const visible = filter === 'ALL' ? members : members.filter(m => m.role === filter)

  const handleRoleChange = async (userId, newRole) => {
    setPromoting(userId)
    const { error } = await supabase.from('users').update({ role: newRole }).eq('id', userId)
    if (!error) { await fetchMembers(); notify(`Role updated to ${newRole}`) }
    else notify('Failed to update role', 'err')
    setPromoting(null)
  }

  const handleRemove = async (userId, email) => {
    if (!window.confirm(`Remove ${email} from the team? They can still log in but lose their role.`)) return
    setDeleting(userId)
    const { error } = await supabase.from('users').update({ role: 'USER' }).eq('id', userId)
    if (!error) { await fetchMembers(); notify(`${email} demoted to USER`) }
    else notify('Failed to remove member', 'err')
    setDeleting(null)
  }

  const stats = {
    total: members.length,
    admins: members.filter(m=>m.role==='ADMIN').length,
    staff: members.filter(m=>m.role==='STAFF').length,
    users: members.filter(m=>m.role==='USER').length,
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label:'Total Members', value:stats.total, color:'text-gray-800' },
          { label:'Admins', value:stats.admins, color:'text-purple-600' },
          { label:'Staff', value:stats.staff, color:'text-blue-600' },
          { label:'Customers', value:stats.users, color:'text-gray-500' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-gray-400 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Notification */}
      {msg.text && (
        <div className={`px-4 py-2.5 rounded-lg border text-sm flex items-center gap-2 ${
          msg.type==='err'
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-green-50 border-green-200 text-green-700'
        }`}>
          {msg.type==='err' ? <X size={13}/> : <UserCheck size={13}/>}
          {msg.text}
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {['ALL','ADMIN','STAFF','USER'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  filter===f ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400'
                }`}>
                {f} {f==='ALL' ? `(${stats.total})` : f==='ADMIN' ? `(${stats.admins})` : f==='STAFF' ? `(${stats.staff})` : `(${stats.users})`}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchMembers} className="btn-ghost py-1.5 px-3 text-xs">
              <RefreshCw size={12} /> Refresh
            </button>
            <button onClick={onAddStaff} className="btn-primary py-1.5 px-3 text-xs">
              <UserPlus size={13} /> Add Staff
            </button>
          </div>
        </div>

        {loading ? <RowSkeleton rows={5} /> : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-400">No members in this category</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr>
                  <th>Member</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Change Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(m => (
                  <tr key={m.id} className="table-row">
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                          m.role==='ADMIN' ? 'bg-purple-500' : m.role==='STAFF' ? 'bg-blue-500' : 'bg-gray-400'
                        }`}>
                          {m.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">{m.email}</p>
                          <p className="text-[10px] text-gray-400 font-mono">{m.id.slice(0,12)}…</p>
                        </div>
                      </div>
                    </td>
                    <td><RoleBadge role={m.role} /></td>
                    <td className="text-xs text-gray-400">
                      {new Date(m.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                    </td>
                    <td>
                      <select
                        value={m.role}
                        onChange={e => handleRoleChange(m.id, e.target.value)}
                        disabled={promoting === m.id}
                        className="input-field py-1 text-xs w-28"
                      >
                        <option value="USER">USER</option>
                        <option value="STAFF">STAFF</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>
                      {m.role !== 'USER' ? (
                        <button
                          onClick={() => handleRemove(m.id, m.email)}
                          disabled={deleting === m.id}
                          className="btn-ghost py-1 px-2 text-xs text-red-500 hover:bg-red-50"
                        >
                          {deleting === m.id
                            ? <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                            : <><UserX size={11} /> Demote</>
                          }
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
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

// ─── Main AdminDashboard ──────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { products, fetchProducts, addProduct, updateProduct, deleteProduct, applyDiscount, removeDiscount, loading } = useProductStore()
  const { orders, fetchOrders, updateOrderStatus } = useOrderStore()

  const [tab, setTab] = useState('overview')
  const [modal, setModal]     = useState({ open:false, mode:'add', product:null })
  const [discModal, setDiscModal] = useState({ open:false, product:null })
  const [delModal, setDelModal]   = useState({ open:false, product:null })
  const [staffModal, setStaffModal] = useState(false)

  const [form, setForm]   = useState(DEF_PRODUCT)
  const [staffForm, setStaffForm] = useState(DEF_STAFF)
  const [discPct, setDiscPct]   = useState('')
  const [saving, setSaving]     = useState(false)
  const [staffSaving, setStaffSaving] = useState(false)
  const [err, setErr]           = useState('')
  const [staffErr, setStaffErr] = useState('')
  const [staffSuccess, setStaffSuccess] = useState('')
  const [showStaffPw, setShowStaffPw]   = useState(false)
  const [totalUsers, setTotalUsers]     = useState(0)

  useEffect(() => {
    fetchProducts()
    fetchOrders()
    supabase.from('users').select('id', { count: 'exact' }).then(({ count }) => setTotalUsers(count || 0))
  }, [])

  const revenue = orders.reduce((s, o) => s + (o.total_amount || 0), 0)
  const lowStock = products.filter(p => p.stock <= 5)

  /* ── Product handlers ── */
  const openAdd  = () => { setForm(DEF_PRODUCT); setErr(''); setModal({ open:true, mode:'add', product:null }) }
  const openEdit = p => {
    setForm({ name:p.name||'', price:p.price||'', category:p.category||'', stock:p.stock||'', image_url:p.image_url||'', description:p.description||'' })
    setErr(''); setModal({ open:true, mode:'edit', product:p })
  }
  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) return setErr('Name, price and category are required')
    setSaving(true)
    const payload = {
      name: form.name.trim(), price: parseFloat(form.price), category: form.category,
      stock: parseInt(form.stock) || 0, image_url: form.image_url || null, description: form.description || null,
    }
    const { error } = modal.mode === 'add' ? await addProduct(payload) : await updateProduct(modal.product.id, payload)
    setSaving(false)
    if (error) return setErr(error)
    setModal({ open:false, mode:'add', product:null })
  }

  /* ── Staff creation ── */
  const handleAddStaff = async () => {
    setStaffErr(''); setStaffSuccess('')
    if (!staffForm.email || !staffForm.password) return setStaffErr('Email and password are required')
    if (staffForm.password.length < 6) return setStaffErr('Password must be at least 6 characters')
    if (staffForm.password !== staffForm.confirmPassword) return setStaffErr('Passwords do not match')

    setStaffSaving(true)
    try {
      // Sign up the new user via Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: staffForm.email,
        password: staffForm.password,
        options: { data: { role: staffForm.role } },
      })
      if (error) throw error

      if (data.user) {
        // Insert into public.users with the chosen role
        const { error: profileErr } = await supabase
          .from('users')
          .upsert({ id: data.user.id, email: staffForm.email, role: staffForm.role })
        if (profileErr) throw profileErr
      }

      setStaffSuccess(`${staffForm.role} account created for ${staffForm.email}`)
      setStaffForm(DEF_STAFF)
      // Refresh user count
      supabase.from('users').select('id', { count: 'exact' }).then(({ count }) => setTotalUsers(count || 0))
    } catch (e) {
      setStaffErr(e.message)
    } finally {
      setStaffSaving(false)
    }
  }

  /* ── Discount handlers ── */
  const handleDiscount = async () => {
    if (!discModal.product) return
    setSaving(true)
    const pct = parseFloat(discPct)
    pct > 0 ? await applyDiscount(discModal.product.id, pct) : await removeDiscount(discModal.product.id)
    setSaving(false); setDiscModal({ open:false, product:null }); setDiscPct('')
  }

  const STATUS_CLS = {
    PENDING:'status-pending', CONFIRMED:'status-confirmed',
    SHIPPED:'status-shipped', DELIVERED:'status-delivered', CANCELLED:'status-cancelled',
  }

  const tabs = [
    { id:'overview', label:'Overview' },
    { id:'products', label:'Products' },
    { id:'orders',   label:'Orders'   },
    { id:'team',     label:'Team'     },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage your platform</p>
        </div>
        <div className="flex gap-2">
          {tab === 'products' && (
            <button onClick={openAdd} className="btn-primary"><Plus size={14} /> Add Product</button>
          )}
          {tab === 'team' && (
            <button onClick={() => { setStaffModal(true); setStaffErr(''); setStaffSuccess(''); setStaffForm(DEF_STAFF) }}
              className="btn-primary"><UserPlus size={14} /> Add Staff Member</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border border-gray-200 rounded-lg p-0.5 w-fit gap-0.5">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${
              tab === t.id ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
            {t.id === 'team' && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full text-[10px] font-bold">
                {totalUsers}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
            <Stat icon={DollarSign} label="Revenue" value={`₹${revenue.toFixed(0)}`} sub={`${orders.length} orders`} iconColor="bg-green-500" />
            <Stat icon={Package} label="Products" value={products.length} sub={`${lowStock.length} low stock`} iconColor="bg-blue-500" />
            <Stat icon={Users} label="Members" value={totalUsers} sub="All accounts" iconColor="bg-purple-500" />
            <Stat icon={ShoppingBag} label="Orders" value={orders.length} sub="All time" iconColor="bg-orange-500" />
          </div>

          {lowStock.length > 0 && (
            <div className="card bg-orange-50 border-orange-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={14} className="text-orange-600" />
                <span className="text-sm font-semibold text-orange-700">Low Stock ({lowStock.length})</span>
              </div>
              {lowStock.map(p => (
                <div key={p.id} className="flex justify-between items-center py-1.5 border-b border-orange-100 last:border-0">
                  <span className="text-sm text-orange-800">{p.name}</span>
                  <span className={`badge text-xs ${p.stock === 0 ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-orange-50 text-orange-700 border border-orange-200'}`}>
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <span className="text-sm font-semibold text-gray-700">Recent Orders</span>
            </div>
            {orders.length === 0 ? (
              <p className="p-8 text-center text-gray-400 text-sm">No orders yet</p>
            ) : (
              <table className="w-full">
                <thead className="table-head">
                  <tr><th>Order</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {orders.slice(0, 8).map(o => (
                    <tr key={o.id} className="table-row">
                      <td className="font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                      <td className="text-gray-400 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                      <td className="font-semibold">₹{o.total_amount?.toFixed(2)}</td>
                      <td><span className={STATUS_CLS[o.status] || 'status-pending'}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── Products Tab ── */}
      {tab === 'products' && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 text-sm text-gray-500">{products.length} products total</div>
          {loading ? <RowSkeleton rows={6} /> : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="table-head">
                  <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Discount</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {products.map(p => {
                    const disc = p.discounts?.[0]?.percentage || 0
                    return (
                      <tr key={p.id} className="table-row">
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                              {p.image_url
                                ? <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><Package size={13} className="text-gray-300" /></div>}
                            </div>
                            <span className="font-medium text-gray-800">{p.name}</span>
                          </div>
                        </td>
                        <td><span className="badge bg-gray-100 text-gray-600 border border-gray-200">{p.category}</span></td>
                        <td className="font-semibold text-gray-800">₹{p.price}</td>
                        <td>
                          <span className={`font-bold ${p.stock === 0 ? 'text-red-500' : p.stock <= 5 ? 'text-orange-600' : 'text-green-600'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td>
                          {disc > 0
                            ? <span className="badge bg-pink-50 text-pink-600 border border-pink-200">{disc}%</span>
                            : <span className="text-gray-400 text-xs">—</span>}
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEdit(p)} className="btn-ghost py-1 px-2 text-xs"><Pencil size={11} /></button>
                            <button
                              onClick={() => { setDiscPct((p.discounts?.[0]?.percentage || 0).toString()); setDiscModal({ open:true, product:p }) }}
                              className="btn-ghost py-1 px-2 text-xs text-orange-500 hover:bg-orange-50"><Tag size={11} /></button>
                            <button onClick={() => setDelModal({ open:true, product:p })}
                              className="btn-ghost py-1 px-2 text-xs text-red-500 hover:bg-red-50"><Trash2 size={11} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Orders Tab ── */}
      {tab === 'orders' && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 text-sm text-gray-500">{orders.length} total orders</div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} className="table-row">
                    <td className="font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>{o.order_items?.length || 0}</td>
                    <td className="font-semibold">₹{o.total_amount?.toFixed(2)}</td>
                    <td><span className={STATUS_CLS[o.status] || 'status-pending'}>{o.status}</span></td>
                    <td>
                      <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)}
                        className="input-field py-1 text-xs w-32">
                        {['PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={6} className="text-center p-8 text-gray-400 text-sm">No orders</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Team Tab ── */}
      {tab === 'team' && (
        <TeamTab onAddStaff={() => { setStaffModal(true); setStaffErr(''); setStaffSuccess(''); setStaffForm(DEF_STAFF) }} />
      )}

      {/* ── Add/Edit Product Modal ── */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open:false, mode:'add', product:null })}
        title={modal.mode === 'add' ? 'Add Product' : 'Edit Product'} size="lg">
        <div className="grid grid-cols-2 gap-3.5">
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Product Name *</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name:e.target.value }))}
              placeholder="Enter product name" className="input-field" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Price (₹) *</label>
            <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price:e.target.value }))}
              placeholder="0.00" min="0" step="0.01" className="input-field" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Stock</label>
            <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock:e.target.value }))}
              placeholder="0" min="0" className="input-field" />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Category *</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category:e.target.value }))} className="input-field">
              <option value="">Select category…</option>
              {CATS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Image URL</label>
            <div className="relative">
              <Image size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="url" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url:e.target.value }))}
                placeholder="https://…" className="input-field pl-8" />
            </div>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description:e.target.value }))}
              rows={2} placeholder="Product description…" className="input-field resize-none" />
          </div>
        </div>
        {err && <p className="text-red-500 text-sm mt-3">{err}</p>}
        <div className="flex gap-3 mt-4">
          <button onClick={() => setModal({ open:false, mode:'add', product:null })} className="flex-1 btn-secondary justify-center">
            <X size={13} /> Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="flex-1 btn-primary justify-center">
            {saving
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Save size={13} /> {modal.mode === 'add' ? 'Add Product' : 'Save Changes'}</>}
          </button>
        </div>
      </Modal>

      {/* ── Add Staff Member Modal ── */}
      <Modal isOpen={staffModal} onClose={() => { setStaffModal(false); setStaffSuccess('') }}
        title="Add Staff Member" size="sm">
        <div className="flex flex-col gap-4">
          {/* Info banner */}
          <div className="flex items-start gap-2.5 px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-lg">
            <Shield size={14} className="text-blue-500 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700 leading-relaxed">
              This creates a new account with the chosen role. The member can log in with these credentials immediately.
            </p>
          </div>

          {/* Success */}
          {staffSuccess && (
            <div className="flex items-center gap-2 px-3 py-2.5 bg-green-50 border border-green-200 rounded-lg">
              <UserCheck size={14} className="text-green-600 shrink-0" />
              <p className="text-sm text-green-700">{staffSuccess}</p>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Email Address *</label>
            <div className="relative">
              <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" value={staffForm.email}
                onChange={e => setStaffForm(f => ({ ...f, email:e.target.value }))}
                placeholder="staff@example.com" className="input-field pl-9"
                disabled={!!staffSuccess} />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Role *</label>
            <select value={staffForm.role}
              onChange={e => setStaffForm(f => ({ ...f, role:e.target.value }))}
              className="input-field" disabled={!!staffSuccess}>
              <option value="STAFF">STAFF — Can manage carts & view inventory</option>
              <option value="ADMIN">ADMIN — Full platform access</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Password *</label>
            <div className="relative">
              <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={showStaffPw ? 'text' : 'password'} value={staffForm.password}
                onChange={e => setStaffForm(f => ({ ...f, password:e.target.value }))}
                placeholder="Min. 6 characters" className="input-field pl-9 pr-9"
                disabled={!!staffSuccess} />
              <button type="button" onClick={() => setShowStaffPw(!showStaffPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                {showStaffPw ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Confirm Password *</label>
            <div className="relative">
              <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={showStaffPw ? 'text' : 'password'} value={staffForm.confirmPassword}
                onChange={e => setStaffForm(f => ({ ...f, confirmPassword:e.target.value }))}
                placeholder="Repeat password" className="input-field pl-9"
                disabled={!!staffSuccess} />
            </div>
          </div>

          {staffErr && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              <X size={13} className="shrink-0" />{staffErr}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button onClick={() => { setStaffModal(false); setStaffSuccess('') }}
              className="flex-1 btn-secondary justify-center">
              {staffSuccess ? 'Close' : 'Cancel'}
            </button>
            {!staffSuccess && (
              <button onClick={handleAddStaff} disabled={staffSaving}
                className="flex-1 btn-primary justify-center">
                {staffSaving
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <><UserPlus size={14} /> Create Account</>}
              </button>
            )}
            {staffSuccess && (
              <button onClick={() => { setStaffSuccess(''); setStaffForm(DEF_STAFF) }}
                className="flex-1 btn-primary justify-center">
                <UserPlus size={14} /> Add Another
              </button>
            )}
          </div>
        </div>
      </Modal>

      {/* ── Discount Modal ── */}
      <Modal isOpen={discModal.open} onClose={() => { setDiscModal({ open:false, product:null }); setDiscPct('') }}
        title="Set Discount" size="sm">
        <p className="text-sm text-gray-500 mb-4">
          Product: <span className="font-semibold text-gray-800">{discModal.product?.name}</span>
        </p>
        <div className="relative mb-4">
          <input type="number" value={discPct} onChange={e => setDiscPct(e.target.value)}
            placeholder="e.g. 15 (set 0 to remove)" min="0" max="90" className="input-field pr-7" />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">%</span>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setDiscModal({ open:false, product:null }); setDiscPct('') }}
            className="flex-1 btn-secondary justify-center">Cancel</button>
          <button onClick={handleDiscount} disabled={saving} className="flex-1 btn-primary justify-center">
            {saving
              ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <><Tag size={13} /> Apply</>}
          </button>
        </div>
      </Modal>

      {/* ── Delete Product Modal ── */}
      <Modal isOpen={delModal.open} onClose={() => setDelModal({ open:false, product:null })}
        title="Delete Product" size="sm">
        <p className="text-sm text-gray-500 mb-4">
          Delete <span className="font-semibold text-gray-800">{delModal.product?.name}</span>? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setDelModal({ open:false, product:null })}
            className="flex-1 btn-secondary justify-center">Cancel</button>
          <button onClick={async () => { await deleteProduct(delModal.product.id); setDelModal({ open:false, product:null }) }}
            className="flex-1 btn-danger justify-center">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </Modal>
    </div>
  )
}
