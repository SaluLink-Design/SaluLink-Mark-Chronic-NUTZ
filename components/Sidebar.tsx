'use client'

import { 
  TrashIcon, 
  SunIcon, 
  UserIcon, 
  ArrowSquareOutIcon, 
  SignOutIcon 
} from '@heroicons/react/24/outline'

interface SidebarProps {
  activeTab: 'new-case' | 'view-cases'
  setActiveTab: (tab: 'new-case' | 'view-cases') => void
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const sidebarItems = [
    { id: 'clear', label: 'Clear conversations', icon: TrashIcon },
    { id: 'light-mode', label: 'Light mode', icon: SunIcon },
    { id: 'account', label: 'My account', icon: UserIcon },
    { id: 'updates', label: 'Updates & FAQ', icon: ArrowSquareOutIcon },
    { id: 'logout', label: 'Log out', icon: SignOutIcon },
  ]

  return (
    <div className="w-72 bg-gradient-to-b from-gray-100 to-gray-100 border-r border-gray-200 flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="font-display font-semibold text-lg text-gray-900">Authi 1.0</h1>
            <p className="text-sm text-gray-600">Chronic Treatment App</p>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="p-6 space-y-4">
        <button
          onClick={() => setActiveTab('new-case')}
          className={`w-full btn-primary flex items-center justify-center gap-2 ${
            activeTab === 'new-case' ? 'bg-gray-800' : ''
          }`}
        >
          <span className="text-lg">+</span>
          New Case
        </button>
        
        <button
          onClick={() => setActiveTab('view-cases')}
          className={`w-full btn-secondary flex items-center justify-center gap-2 ${
            activeTab === 'view-cases' ? 'bg-gray-100' : ''
          }`}
        >
          <span className="text-lg">📋</span>
          View Cases
        </button>
      </div>

      {/* Sidebar Items */}
      <div className="flex-1 px-6 pb-6">
        <div className="space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className="sidebar-item w-full"
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-gray-200">
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Does not submit requests to medical aids
          </p>
        </div>
      </div>
    </div>
  )
}
