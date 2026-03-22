import { NavLink, useLocation } from 'react-router-dom'
import { Workflow, Boxes, PlayCircle } from 'lucide-react'

const NAV_ITEMS = [
  { label: '工作流', to: '/dashboard', icon: Workflow },
  { label: '任务', to: '/nodes', icon: Boxes },
  { label: '运行', to: '/queue', icon: PlayCircle },
]

export default function NavBar() {
  const location = useLocation()

  return (
    <nav
      style={{ height: 'var(--toolbar-height)' }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center px-4 gap-1 bg-white border-b border-gray-200"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-6">
        <div
          className="w-7 h-7 rounded flex items-center justify-center text-white text-sm font-bold"
          style={{ background: 'var(--brand-blue)' }}
        >
          F
        </div>
        <span className="font-semibold text-gray-900 text-sm">FlowBuilder</span>
      </div>

      {/* Nav tabs */}
      <div className="flex items-center gap-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
          const isActive =
            to === '/dashboard'
              ? location.pathname.startsWith('/dashboard') || location.pathname === '/'
              : location.pathname.startsWith(to)

          return (
            <NavLink
              key={to}
              to={to}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }
              `}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          )
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User avatar */}
      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-medium">
        U
      </div>
    </nav>
  )
}
