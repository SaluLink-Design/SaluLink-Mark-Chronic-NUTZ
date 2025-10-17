'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import MainContent from '@/components/MainContent'
import { AuthiProvider } from '@/contexts/AuthiContext'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'new-case' | 'view-cases'>('new-case')

  return (
    <AuthiProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <MainContent activeTab={activeTab} />
      </div>
    </AuthiProvider>
  )
}
