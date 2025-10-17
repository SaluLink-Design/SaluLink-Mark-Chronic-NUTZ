'use client'

import { useState } from 'react'
import { useAuthi } from '@/contexts/AuthiContext'

export default function ClinicalNotesInput() {
  const [notes, setNotes] = useState('')
  const { analyzeClinicalNotes, isAnalyzing, analysisResults } = useAuthi()

  const handleAnalyze = async () => {
    if (notes.trim()) {
      await analyzeClinicalNotes(notes)
    }
  }

  const sampleNotes = [
    "Patient presents with chest pain, shortness of breath, and fatigue. History of hypertension and diabetes. ECG shows ST elevation. Troponin levels elevated.",
    "65-year-old male with chronic heart failure, ejection fraction 35%. Currently on ACE inhibitors and diuretics. Recent weight gain and ankle swelling.",
    "Patient with type 2 diabetes mellitus, HbA1c 8.5%. Complains of polyuria, polydipsia, and blurred vision. Blood glucose levels consistently elevated."
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          Patient Clinical Notes
        </h2>
        <p className="text-gray-600">
          Enter or paste the patient's clinical notes. Our AI will analyze the text to identify potential chronic conditions.
        </p>
      </div>

      {/* Text Input Area */}
      <div className="card p-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Patient Notes:
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter patient clinical notes here..."
          className="w-full h-64 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all duration-200 resize-none"
        />
        
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {notes.length} characters
          </div>
          
          <button
            onClick={handleAnalyze}
            disabled={!notes.trim() || isAnalyzing}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Analyzing...
              </div>
            ) : (
              'Analyze Note'
            )}
          </button>
        </div>
      </div>

      {/* Sample Notes */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Sample Notes</h3>
        <div className="grid gap-3">
          {sampleNotes.map((sample, index) => (
            <button
              key={index}
              onClick={() => setNotes(sample)}
              className="text-left p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <p className="text-sm text-gray-700">{sample}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Analysis Results */}
      {analysisResults.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Analysis Results</h3>
          <div className="space-y-4">
            {analysisResults.map((result, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{result.condition}</h4>
                  <span className="text-sm text-gray-600">
                    {Math.round(result.confidence * 100)}% confidence
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <p className="mb-2">Suggested ICD Codes:</p>
                  <div className="flex flex-wrap gap-2">
                    {result.icd_codes.map((code, codeIndex) => (
                      <span
                        key={codeIndex}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        {code.code} - {code.description}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
