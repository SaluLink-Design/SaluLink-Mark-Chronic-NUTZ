'use client'

import { useAuthi } from '@/contexts/AuthiContext'
import { DocumentArrowDownIcon, EyeIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

export default function ExportSection() {
  const { 
    selectedICDCodes,
    selectedDiagnosticProcedures,
    selectedOngoingProcedures,
    selectedMedicines,
    evidenceFiles,
    planType,
    exportToPDF,
    saveCase,
    isLoading
  } = useAuthi()

  const handleExportPDF = async () => {
    await exportToPDF()
  }

  const handleSaveCase = async () => {
    await saveCase()
  }

  const getTotalMedicineCost = () => {
    return selectedMedicines.reduce((total, medicine) => {
      const cost = ['core', 'priority', 'saver'].includes(planType) 
        ? medicine.cda_core_priority_saver 
        : medicine.cda_executive_comprehensive
      return total + cost
    }, 0)
  }

  const getExcludedMedicines = () => {
    return selectedMedicines.filter(medicine => 
      medicine.excluded_plans.includes(planType)
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          Export PMB-Compliant Claim
        </h2>
        <p className="text-gray-600">
          Review your case details and generate a complete PMB-compliant claim document 
          ready for submission to medical schemes.
        </p>
      </div>

      {/* Case Summary */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Case Summary</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Diagnosis</h4>
              <div className="space-y-1">
                {selectedICDCodes.map((code, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircleIcon className="w-4 h-4 text-green-500" />
                    <span className="font-mono text-gray-700">{code.code}</span>
                    <span className="text-gray-600">{code.description}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2">Procedures</h4>
              <div className="space-y-1">
                <div className="text-sm">
                  <span className="font-medium text-blue-600">Diagnostic:</span> {selectedDiagnosticProcedures.length}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-green-600">Ongoing:</span> {selectedOngoingProcedures.length}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Medications</h4>
              <div className="space-y-1">
                <div className="text-sm">
                  <span className="font-medium text-gray-700">Total:</span> {selectedMedicines.length}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-gray-700">Monthly Cost:</span> R{getTotalMedicineCost()}
                </div>
                {getExcludedMedicines().length > 0 && (
                  <div className="text-sm">
                    <span className="font-medium text-yellow-600">Require Motivation:</span> {getExcludedMedicines().length}
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2">Evidence</h4>
              <div className="text-sm">
                <span className="font-medium text-gray-700">Files:</span> {evidenceFiles.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Information */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Plan Information</h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Selected Plan</p>
              <p className="text-sm text-gray-600 capitalize">{planType} Plan</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Coverage Type</p>
              <p className="font-medium text-gray-900">
                {['core', 'priority', 'saver'].includes(planType) ? 'Core/Priority/Saver' : 'Executive/Comprehensive'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Check */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">PMB Compliance Check</h3>
        
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-700">
              ICD-10 codes selected: {selectedICDCodes.length > 0 ? '✓' : '✗'}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-700">
              Treatment procedures selected: {(selectedDiagnosticProcedures.length + selectedOngoingProcedures.length) > 0 ? '✓' : '✗'}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-700">
              Medications selected: {selectedMedicines.length > 0 ? '✓' : '✗'}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-700">
              Supporting evidence uploaded: {evidenceFiles.length > 0 ? '✓' : '✗'}
            </span>
          </div>
        </div>

        {getExcludedMedicines().length > 0 && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> {getExcludedMedicines().length} medication(s) require motivation letters 
              as they are not covered under the {planType} plan.
            </p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Generate Claim Document</h3>
            <p className="text-sm text-gray-600">
              Export a complete PMB-compliant claim package as PDF
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveCase}
              disabled={isLoading}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Case
            </button>
            
            <button
              onClick={handleExportPDF}
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <DocumentArrowDownIcon className="w-4 h-4" />
              )}
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Document Preview</h3>
          <button className="btn-secondary flex items-center gap-2">
            <EyeIcon className="w-4 h-4" />
            Preview
          </button>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-gray-500 text-sm">
            Document preview will be available after export
          </p>
        </div>
      </div>
    </div>
  )
}
