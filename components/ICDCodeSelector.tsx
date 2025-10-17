'use client'

import { useAuthi } from '@/contexts/AuthiContext'
import { ICDCode } from '@/types'

export default function ICDCodeSelector() {
  const { 
    analysisResults, 
    selectedICDCodes, 
    setSelectedICDCodes 
  } = useAuthi()

  const handleCodeToggle = (code: ICDCode) => {
    const isSelected = selectedICDCodes.some((c: { code: string }) => c.code === code.code)
    
    if (isSelected) {
      setSelectedICDCodes(selectedICDCodes.filter((c: { code: string }) => c.code !== code.code))
    } else {
      setSelectedICDCodes([...selectedICDCodes, code])
    }
  }

  const allICDCodes = analysisResults.flatMap((result: { icd_codes: any }) => result.icd_codes)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          ICD-10 Code Selection
        </h2>
        <p className="text-gray-600">
          Select the appropriate ICD-10 codes for the diagnosed conditions. You can select multiple codes if applicable.
        </p>
      </div>

      {allICDCodes.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-gray-500">No ICD codes available. Please analyze clinical notes first.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {analysisResults.map((result: { condition: any; confidence: number; icd_codes: any[] }, resultIndex: any) => (
            <div key={resultIndex} className="card p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {result.condition} ({Math.round(result.confidence * 100)}% confidence)
              </h3>
              
              <div className="space-y-3">
                {result.icd_codes.map((code: ICDCode, codeIndex: any) => {
                  const isSelected = selectedICDCodes.some((c: { code: any }) => c.code === code.code)
                  
                  return (
                    <div
                      key={codeIndex}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors duration-200 ${
                        isSelected 
                          ? 'border-primary-500 bg-primary-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleCodeToggle(code)}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleCodeToggle(code)}
                          className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-medium text-primary-600">
                              {code.code}
                            </span>
                            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                              {code.system === 'cardiovascular' ? 'Cardiovascular' : 'Endocrine'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">{code.description}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Selected Codes Summary */}
      {selectedICDCodes.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Selected ICD-10 Codes ({selectedICDCodes.length})
          </h3>
          <div className="space-y-2">
            {selectedICDCodes.map((code: ICDCode, index: any) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-mono text-sm font-medium text-gray-900">
                    {code.code}
                  </span>
                  <p className="text-sm text-gray-600">{code.description}</p>
                </div>
                <button
                  onClick={() => handleCodeToggle(code)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
