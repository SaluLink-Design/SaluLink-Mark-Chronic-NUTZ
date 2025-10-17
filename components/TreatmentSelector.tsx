'use client'

import { useAuthi } from '@/contexts/AuthiContext'
import { Procedure } from '@/types'

export default function TreatmentSelector() {
  const { 
    analysisResults,
    selectedDiagnosticProcedures,
    setSelectedDiagnosticProcedures,
    selectedOngoingProcedures,
    setSelectedOngoingProcedures
  } = useAuthi()

  const handleDiagnosticToggle = (procedure: Procedure) => {
    const isSelected = selectedDiagnosticProcedures.some(p => p.code === procedure.code)
    
    if (isSelected) {
      setSelectedDiagnosticProcedures(selectedDiagnosticProcedures.filter(p => p.code !== procedure.code))
    } else {
      setSelectedDiagnosticProcedures([...selectedDiagnosticProcedures, procedure])
    }
  }

  const handleOngoingToggle = (procedure: Procedure) => {
    const isSelected = selectedOngoingProcedures.some(p => p.code === procedure.code)
    
    if (isSelected) {
      setSelectedOngoingProcedures(selectedOngoingProcedures.filter(p => p.code !== procedure.code))
    } else {
      setSelectedOngoingProcedures([...selectedOngoingProcedures, procedure])
    }
  }

  const allDiagnosticProcedures = analysisResults.flatMap(result => result.suggested_treatments.diagnostic)
  const allOngoingProcedures = analysisResults.flatMap(result => result.suggested_treatments.ongoing_management)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          Treatment Basket Selection
        </h2>
        <p className="text-gray-600">
          Select the diagnostic and ongoing management procedures for the confirmed conditions. 
          Each procedure includes coverage limits based on your plan type.
        </p>
      </div>

      {/* Diagnostic Basket */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Diagnostic Basket
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Tests and investigations for diagnosis confirmation
        </p>
        
        {allDiagnosticProcedures.length === 0 ? (
          <p className="text-gray-500 text-sm">No diagnostic procedures available.</p>
        ) : (
          <div className="space-y-3">
            {allDiagnosticProcedures.map((procedure, index) => {
              const isSelected = selectedDiagnosticProcedures.some(p => p.code === procedure.code)
              
              return (
                <div
                  key={index}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors duration-200 ${
                    isSelected 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleDiagnosticToggle(procedure)}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleDiagnosticToggle(procedure)}
                      className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{procedure.name}</span>
                        <span className="font-mono text-xs text-gray-500">({procedure.code})</span>
                        {procedure.coverage_count && (
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                            Covered: {procedure.coverage_count}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{procedure.description}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Ongoing Management Basket */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Ongoing Management Basket
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Procedures and consultations for long-term condition management
        </p>
        
        {allOngoingProcedures.length === 0 ? (
          <p className="text-gray-500 text-sm">No ongoing management procedures available.</p>
        ) : (
          <div className="space-y-3">
            {allOngoingProcedures.map((procedure, index) => {
              const isSelected = selectedOngoingProcedures.some(p => p.code === procedure.code)
              
              return (
                <div
                  key={index}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors duration-200 ${
                    isSelected 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleOngoingToggle(procedure)}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleOngoingToggle(procedure)}
                      className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{procedure.name}</span>
                        <span className="font-mono text-xs text-gray-500">({procedure.code})</span>
                        {procedure.coverage_count && (
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                            Covered: {procedure.coverage_count}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{procedure.description}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Selected Procedures Summary */}
      {(selectedDiagnosticProcedures.length > 0 || selectedOngoingProcedures.length > 0) && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Selected Procedures
          </h3>
          
          {selectedDiagnosticProcedures.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-800 mb-2">Diagnostic ({selectedDiagnosticProcedures.length})</h4>
              <div className="space-y-2">
                {selectedDiagnosticProcedures.map((procedure, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                    <span className="text-sm text-gray-700">{procedure.name}</span>
                    <button
                      onClick={() => handleDiagnosticToggle(procedure)}
                      className="text-red-600 hover:text-red-800 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {selectedOngoingProcedures.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Ongoing Management ({selectedOngoingProcedures.length})</h4>
              <div className="space-y-2">
                {selectedOngoingProcedures.map((procedure, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <span className="text-sm text-gray-700">{procedure.name}</span>
                    <button
                      onClick={() => handleOngoingToggle(procedure)}
                      className="text-red-600 hover:text-red-800 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
