'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Case, DiagnosisResult, Condition, ICDCode, Procedure, Medicine, EvidenceFile } from '@/types'

interface AuthiContextType {
  // Current case state
  currentCase: Case | null
  setCurrentCase: (case_: Case | null) => void
  
  // Analysis state
  isAnalyzing: boolean
  analysisResults: DiagnosisResult[]
  setAnalysisResults: (results: DiagnosisResult[]) => void
  
  // Selected items
  selectedICDCodes: ICDCode[]
  setSelectedICDCodes: (codes: ICDCode[]) => void
  
  selectedDiagnosticProcedures: Procedure[]
  setSelectedDiagnosticProcedures: (procedures: Procedure[]) => void
  
  selectedOngoingProcedures: Procedure[]
  setSelectedOngoingProcedures: (procedures: Procedure[]) => void
  
  selectedMedicines: Medicine[]
  setSelectedMedicines: (medicines: Medicine[]) => void
  
  evidenceFiles: EvidenceFile[]
  setEvidenceFiles: (files: EvidenceFile[]) => void
  
  // Plan type
  planType: 'core' | 'priority' | 'saver' | 'executive' | 'comprehensive' | 'keycare'
  setPlanType: (type: 'core' | 'priority' | 'saver' | 'executive' | 'comprehensive' | 'keycare') => void
  
  // Actions
  analyzeClinicalNotes: (notes: string) => Promise<void>
  addEvidenceFile: (file: File, procedureId: string) => Promise<void>
  removeEvidenceFile: (fileId: string) => void
  exportToPDF: () => Promise<void>
  saveCase: () => Promise<void>
  
  // Loading states
  isLoading: boolean
  error: string | null
}

const AuthiContext = createContext<AuthiContextType | undefined>(undefined)

export function AuthiProvider({ children }: { children: ReactNode }) {
  const [currentCase, setCurrentCase] = useState<Case | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResults, setAnalysisResults] = useState<DiagnosisResult[]>([])
  const [selectedICDCodes, setSelectedICDCodes] = useState<ICDCode[]>([])
  const [selectedDiagnosticProcedures, setSelectedDiagnosticProcedures] = useState<Procedure[]>([])
  const [selectedOngoingProcedures, setSelectedOngoingProcedures] = useState<Procedure[]>([])
  const [selectedMedicines, setSelectedMedicines] = useState<Medicine[]>([])
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([])
  const [planType, setPlanType] = useState<'core' | 'priority' | 'saver' | 'executive' | 'comprehensive' | 'keycare'>('core')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const analyzeClinicalNotes = async (notes: string) => {
    setIsAnalyzing(true)
    setError(null)
    
    try {
      // Simulate API call to ClinicalBERT + Authi 1.0
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes }),
      })
      
      if (!response.ok) {
        throw new Error('Analysis failed')
      }
      
      const results = await response.json()
      setAnalysisResults(results)
      
      // Auto-select the highest confidence condition
      if (results.length > 0) {
        const topResult = results[0]
        setSelectedICDCodes(topResult.icd_codes)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const addEvidenceFile = async (file: File, procedureId: string) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('procedureId', procedureId)
      
      const response = await fetch('/api/upload-evidence', {
        method: 'POST',
        body: formData,
      })
      
      if (!response.ok) {
        throw new Error('Upload failed')
      }
      
      const evidenceFile: EvidenceFile = await response.json()
      setEvidenceFiles(prev => [...prev, evidenceFile])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setIsLoading(false)
    }
  }

  const removeEvidenceFile = (fileId: string) => {
    setEvidenceFiles(prev => prev.filter(file => file.id !== fileId))
  }

  const exportToPDF = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          case: currentCase,
          selectedICDCodes,
          selectedDiagnosticProcedures,
          selectedOngoingProcedures,
          selectedMedicines,
          evidenceFiles,
          planType,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Export failed')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `PMB-Claim-${Date.now()}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setIsLoading(false)
    }
  }

  const saveCase = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const caseData: Case = {
        id: currentCase?.id || `case-${Date.now()}`,
        patient_notes: currentCase?.patient_notes || '',
        conditions: analysisResults.map(result => ({
          name: result.condition,
          system: 'cardiovascular', // This would be determined by the analysis
          icd_codes: result.icd_codes,
          diagnostic_procedures: result.suggested_treatments.diagnostic,
          ongoing_procedures: result.suggested_treatments.ongoing_management,
          medicines: [],
          specialist_coverage: undefined,
        })),
        selected_icd_codes: selectedICDCodes,
        selected_treatments: {
          diagnostic: selectedDiagnosticProcedures,
          ongoing: selectedOngoingProcedures,
        },
        selected_medicines: selectedMedicines,
        evidence_files: evidenceFiles,
        plan_type: planType,
        created_at: currentCase?.created_at || new Date(),
        updated_at: new Date(),
        status: 'draft',
      }
      
      const response = await fetch('/api/save-case', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(caseData),
      })
      
      if (!response.ok) {
        throw new Error('Save failed')
      }
      
      setCurrentCase(caseData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setIsLoading(false)
    }
  }

  const value: AuthiContextType = {
    currentCase,
    setCurrentCase,
    isAnalyzing,
    analysisResults,
    setAnalysisResults,
    selectedICDCodes,
    setSelectedICDCodes,
    selectedDiagnosticProcedures,
    setSelectedDiagnosticProcedures,
    selectedOngoingProcedures,
    setSelectedOngoingProcedures,
    selectedMedicines,
    setSelectedMedicines,
    evidenceFiles,
    setEvidenceFiles,
    planType,
    setPlanType,
    analyzeClinicalNotes,
    addEvidenceFile,
    removeEvidenceFile,
    exportToPDF,
    saveCase,
    isLoading,
    error,
  }

  return (
    <AuthiContext.Provider value={value}>
      {children}
    </AuthiContext.Provider>
  )
}

export function useAuthi() {
  const context = useContext(AuthiContext)
  if (context === undefined) {
    throw new Error('useAuthi must be used within an AuthiProvider')
  }
  return context
}
