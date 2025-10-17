'use client'

import { useAuthi } from '@/contexts/AuthiContext'
import NewCaseView from './NewCaseView'
import ViewCasesView from './ViewCasesView'

interface MainContentProps {
  activeTab: 'new-case' | 'view-cases'
}

export default function MainContent({ activeTab }: MainContentProps) {
  const { error } = useAuthi()

  return (
    <div className="flex-1 flex flex-col">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'new-case' && <NewCaseView />}
        {activeTab === 'view-cases' && <ViewCasesView />}
      </div>
    </div>
  )
}
