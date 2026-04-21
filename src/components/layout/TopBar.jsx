import { Search, Bell } from 'lucide-react'
import { useProductStore } from '../../store/productStore'
import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/': 'Shop', '/groceries': 'Groceries', '/cart': 'Shopping Cart',
  '/orders': 'My Orders', '/admin': 'Admin Dashboard',
  '/admin/inventory': 'Inventory', '/staff': 'Manage Carts', '/staff/orders': 'All Orders', '/staff/inventory': 'Inventory',
}

export default function TopBar() {
  const { searchQuery, setSearch } = useProductStore()
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'SmartCart'
  const showSearch = pathname === '/' || pathname === '/groceries'

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 shrink-0">
      <h2 className="font-semibold text-gray-800 text-base">{title}</h2>
      <div className="flex-1" />
      {showSearch && (
        <div className="relative w-64">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search…" value={searchQuery}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 py-2 text-sm" />
        </div>
      )}
      <button className="relative p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all">
        <Bell size={15} />
        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-primary-500 rounded-full" />
      </button>
    </header>
  )
}
