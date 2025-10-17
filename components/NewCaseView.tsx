'use client'

import { useState } from 'react'
import { useAuthi } from '@/contexts/AuthiContext'
import ClinicalNotesInput from './ClinicalNotesInput'
import ICDCodeSelector from './ICDCodeSelector'
import TreatmentSelector from './TreatmentSelector'
import MedicineSelector from './MedicineSelector'
import EvidenceUpload from './EvidenceUpload'
import ExportSection from './ExportSection'

export default function NewCaseView() {
  const [currentStep, setCurrentStep] = useState(1)
  const { 
    isAnalyzing, 
    analysisResults, 
    selectedICDCodes,
    selectedDiagnosticProcedures,
    selectedOngoingProcedures,
    selectedMedicines,
    evidenceFiles,
    planType,
    setPlanType,
    isLoading
  } = useAuthi()

  const steps = [
    { id: 1, name: 'Clinical Notes', description: 'Enter patient notes' },
    { id: 2, name: 'ICD Codes', description: 'Select diagnosis codes' },
    { id: 3, name: 'Treatments', description: 'Choose procedures' },
    { id: 4, name: 'Medicines', description: 'Select medications' },
    { id: 5, name: 'Evidence', description: 'Upload documents' },
    { id: 6, name: 'Export', description: 'Generate claim' },
  ]

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return analysisResults.length > 0
      case 2:
        return selectedICDCodes.length > 0
      case 3:
        return selectedDiagnosticProcedures.length > 0 || selectedOngoingProcedures.length > 0
      case 4:
        return selectedMedicines.length > 0
      case 5:
        return evidenceFiles.length > 0
      case 6:
        return true
      default:
        return false
    }
  }

  const nextStep = () => {
    if (canProceedToNext() && currentStep < 6) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold text-gray-900">
              New Chronic Case
            </h1>
            <p className="text-gray-600 mt-1">
              Create PMB-compliant documentation for chronic conditions
            </p>
          </div>
          
          {/* Plan Type Selector */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Plan Type:</label>
            <select
              value={planType}
              onChange={(e) => setPlanType(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="core">Core</option>
              <option value="priority">Priority</option>
              <option value="saver">Saver</option>
              <option value="executive">Executive</option>
              <option value="comprehensive">Comprehensive</option>
              <option value="keycare">KeyCare</option>
            </select>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="border-b border-gray-200 px-8 py-4">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                currentStep >= step.id 
                  ? 'bg-primary-500 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {step.id}
              </div>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  currentStep >= step.id ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {step.name}
                </p>
                <p className="text-xs text-gray-500">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-16 h-0.5 mx-4 ${
                  currentStep > step.id ? 'bg-primary-500' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-8">
          {currentStep === 1 && <ClinicalNotesInput />}
          {currentStep === 2 && <ICDCodeSelector />}
          {currentStep === 3 && <TreatmentSelector />}
          {currentStep === 4 && <MedicineSelector />}
          {currentStep === 5 && <EvidenceUpload />}
          {currentStep === 6 && <ExportSection />}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="border-t border-gray-200 px-8 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="flex items-center gap-4">
            {isAnalyzing && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
                Analyzing clinical notes...
              </div>
            )}
            
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
                Processing...
              </div>
            )}
          </div>
          
          <button
            onClick={nextStep}
            disabled={!canProceedToNext() || currentStep === 6 || isAnalyzing || isLoading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentStep === 6 ? 'Complete' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
