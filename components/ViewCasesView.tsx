'use client'

import { useState, useEffect } from 'react'
import { useAuthi } from '@/contexts/AuthiContext'
import { Case } from '@/types'
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  DocumentTextIcon,
  CalendarIcon,
  UserIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline'

export default function ViewCasesView() {
  const [cases, setCases] = useState<Case[]>([])
  const [filteredCases, setFilteredCases] = useState<Case[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'completed' | 'submitted'>('all')
  const [isLoading, setIsLoading] = useState(true)

  // Load cases on component mount
  useEffect(() => {
    loadCases()
  }, [])

  // Filter cases based on search and status
  useEffect(() => {
    let filtered = cases

    if (searchTerm) {
      filtered = filtered.filter(case_ =>
        case_.patient_notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        case_.conditions.some(condition => 
          condition.name.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        case_.selected_icd_codes.some(code =>
          code.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          code.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(case_ => case_.status === statusFilter)
    }

    setFilteredCases(filtered)
  }, [cases, searchTerm, statusFilter])

  const loadCases = async () => {
    setIsLoading(true)
    try {
      // This would normally fetch from the API
      // For now, we'll use sample data
      const sampleCases: Case[] = [
        {
          id: 'case-001',
          patient_notes: '65-year-old male with chronic heart failure, ejection fraction 35%. Currently on ACE inhibitors and diuretics.',
          conditions: [],
          selected_icd_codes: [],
          selected_treatments: { diagnostic: [], ongoing: [] },
          selected_medicines: [],
          evidence_files: [],
          plan_type: 'core',
          created_at: new Date('2024-01-15'),
          updated_at: new Date('2024-01-15'),
          status: 'completed'
        },
        {
          id: 'case-002',
          patient_notes: 'Patient with type 2 diabetes mellitus, HbA1c 8.5%. Complains of polyuria, polydipsia, and blurred vision.',
          conditions: [],
          selected_icd_codes: [],
          selected_treatments: { diagnostic: [], ongoing: [] },
          selected_medicines: [],
          evidence_files: [],
          plan_type: 'executive',
          created_at: new Date('2024-01-10'),
          updated_at: new Date('2024-01-10'),
          status: 'draft'
        }
      ]
      
      setCases(sampleCases)
    } catch (error) {
      console.error('Failed to load cases:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'submitted':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPlanTypeColor = (planType: string) => {
    switch (planType) {
      case 'core':
        return 'bg-gray-100 text-gray-800'
      case 'priority':
        return 'bg-blue-100 text-blue-800'
      case 'saver':
        return 'bg-green-100 text-green-800'
      case 'executive':
        return 'bg-purple-100 text-purple-800'
      case 'comprehensive':
        return 'bg-indigo-100 text-indigo-800'
      case 'keycare':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold text-gray-900">
              View Cases
            </h1>
            <p className="text-gray-600 mt-1">
              Manage and review your chronic condition cases
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {filteredCases.length} of {cases.length} cases
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 px-8 py-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search cases..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
              <option value="submitted">Submitted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cases List */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <DocumentTextIcon className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No cases found</p>
            <p className="text-sm">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="p-8">
            <div className="grid gap-4">
              {filteredCases.map((case_) => (
                <div key={case_.id} className="card p-6 hover:shadow-medium transition-shadow duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium text-gray-900">Case #{case_.id}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(case_.status)}`}>
                          {case_.status}
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPlanTypeColor(case_.plan_type)}`}>
                          {case_.plan_type}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {truncateText(case_.patient_notes, 200)}
                      </p>
                      
                      <div className="flex items-center gap-6 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          <span>Created {formatDate(case_.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          <span>Updated {formatDate(case_.updated_at)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DocumentTextIcon className="w-3 h-3" />
                          <span>{case_.selected_icd_codes.length} ICD codes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DocumentTextIcon className="w-3 h-3" />
                          <span>{case_.evidence_files.length} evidence files</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
