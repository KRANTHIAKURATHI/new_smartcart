import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  ShoppingBag, ShoppingCart, Package, LayoutDashboard,
  LogOut, Tag, Zap, Wrench, Leaf, ClipboardList, BarChart2
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import { useProductStore } from '../../store/productStore'

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, signOut } = useAuthStore()
  const { getItemCount } = useCartStore()
  const { categories, selectedCategory, setCategory } = useProductStore()

  const cartCount = getItemCount()
  const handleSignOut = async () => { await signOut(); navigate('/auth') }

  // Read role directly from profile state — reactive
  const role = profile?.role
  const isAdmin = role === 'ADMIN'
  const isStaff = role === 'STAFF' || role === 'ADMIN'

  const navCls = ({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`

  return (
    <aside className="w-60 h-full flex flex-col bg-white border-r border-gray-200 shrink-0">
      {/* Brand */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            <Zap size={15} className="text-white" fill="white" />
          </div>
          <span className="font-display font-bold text-gray-800 text-base">SmartCart</span>
        </div>
      </div>

      {/* User pill */}
      <div className="px-3 py-2.5 border-b border-gray-100">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-gray-50">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 ${
            isAdmin ? 'bg-purple-500' : isStaff ? 'bg-blue-500' : 'bg-primary-500'
          }`}>
            {profile?.email?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-gray-700 text-xs font-medium truncate">{profile?.email || '…'}</p>
            <span className={`text-[10px] font-bold ${
              isAdmin ? 'text-purple-600' : isStaff ? 'text-blue-600' : 'text-primary-600'
            }`}>
              {role || '…'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 flex flex-col gap-4">

        {/* Shop section */}
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">Shop</p>
          <div className="flex flex-col gap-0.5">
            <NavLink to="/" end className={navCls}>
              <ShoppingBag size={15} /><span className="flex-1">All Products</span>
            </NavLink>
            <NavLink to="/groceries" className={navCls}>
              <Leaf size={15} /><span className="flex-1">Groceries</span>
            </NavLink>
            <NavLink to="/orders" className={navCls}>
              <Package size={15} /><span className="flex-1">My Orders</span>
            </NavLink>
            <NavLink to="/cart" className={navCls}>
              <ShoppingCart size={15} />
              <span className="flex-1">Cart</span>
              {cartCount > 0 && (
                <span className="bg-primary-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </NavLink>
          </div>
        </div>

        {/* Admin section */}
        {isAdmin && (
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">Admin</p>
            <div className="flex flex-col gap-0.5">
              <NavLink to="/admin" end className={navCls}>
                <LayoutDashboard size={15} /><span>Dashboard</span>
              </NavLink>
              <NavLink to="/admin/inventory" className={navCls}>
                <BarChart2 size={15} /><span>Inventory</span>
              </NavLink>
            </div>
          </div>
        )}

        {/* Staff section */}
        {isStaff && (
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">Staff</p>
            <div className="flex flex-col gap-0.5">
              <NavLink to="/staff" end className={navCls}>
                <Wrench size={15} /><span>Manage Carts</span>
              </NavLink>
              <NavLink to="/staff/orders" className={navCls}>
                <ClipboardList size={15} /><span>All Orders</span>
              </NavLink>
              <NavLink to="/staff/inventory" className={navCls}>
                <BarChart2 size={15} /><span>Inventory</span>
              </NavLink>
            </div>
          </div>
        )}

        {/* Browse by Category */}
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">Browse</p>
          <div className="flex flex-col gap-0.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => { setCategory(cat); navigate('/') }}
                className={`nav-link ${
                  selectedCategory === cat && location.pathname === '/' ? 'nav-link-active' : ''
                }`}
              >
                <Tag size={13} /><span>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sign out */}
      <div className="p-2 border-t border-gray-100">
        <button
          onClick={handleSignOut}
          className="nav-link w-full text-red-500 hover:text-red-700 hover:bg-red-50"
        >
          <LogOut size={15} /><span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
