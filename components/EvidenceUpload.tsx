'use client'

import { useState } from 'react'
import { useAuthi } from '@/contexts/AuthiContext'
import { EvidenceFile } from '@/types'
import { useDropzone } from 'react-dropzone'
import { DocumentIcon, XMarkIcon, PaperClipIcon } from '@heroicons/react/24/outline'

export default function EvidenceUpload() {
  const { 
    selectedDiagnosticProcedures,
    selectedOngoingProcedures,
    evidenceFiles,
    addEvidenceFile,
    removeEvidenceFile
  } = useAuthi()

  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set())

  const allProcedures = [...selectedDiagnosticProcedures, ...selectedOngoingProcedures]

  const onDrop = async (acceptedFiles: File[], procedureId: string) => {
    for (const file of acceptedFiles) {
      setUploadingFiles(prev => new Set(prev).add(file.name))
      try {
        await addEvidenceFile(file, procedureId)
      } catch (error) {
        console.error('Upload failed:', error)
      } finally {
        setUploadingFiles(prev => {
          const newSet = new Set(prev)
          newSet.delete(file.name)
          return newSet
        })
      }
    }
  }

  const getEvidenceForProcedure = (procedureId: string) => {
    return evidenceFiles.filter(file => file.procedure_id === procedureId)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return '🖼️'
    if (fileType.includes('pdf')) return '📄'
    if (fileType.includes('word')) return '📝'
    return '📎'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          Evidence Upload
        </h2>
        <p className="text-gray-600">
          Upload supporting documentation for each selected procedure. 
          This evidence is required for PMB compliance and audit purposes.
        </p>
      </div>

      {allProcedures.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-gray-500">No procedures selected. Please select treatments first.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {allProcedures.map((procedure, index) => {
            const procedureEvidence = getEvidenceForProcedure(procedure.code)
            
            return (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <DocumentIcon className="w-6 h-6 text-gray-600" />
                  <div>
                    <h3 className="font-medium text-gray-900">{procedure.name}</h3>
                    <p className="text-sm text-gray-600">{procedure.description}</p>
                    <p className="text-xs text-gray-500">Code: {procedure.code}</p>
                  </div>
                </div>

                {/* Upload Area */}
                <ProcedureUploadArea 
                  procedureId={procedure.code}
                  onDrop={onDrop}
                  isUploading={Array.from(uploadingFiles).some(fileName => 
                    procedureEvidence.some(evidence => evidence.name === fileName)
                  )}
                />

                {/* Uploaded Files */}
                {procedureEvidence.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Uploaded Evidence ({procedureEvidence.length})
                    </h4>
                    <div className="space-y-2">
                      {procedureEvidence.map((evidence, evidenceIndex) => (
                        <div key={evidenceIndex} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{getFileIcon(evidence.type)}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{evidence.name}</p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(evidence.size)} • Uploaded {new Date(evidence.uploaded_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeEvidenceFile(evidence.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Summary */}
      {evidenceFiles.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Evidence Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{evidenceFiles.length}</p>
              <p className="text-sm text-blue-700">Total Files</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {allProcedures.filter(proc => getEvidenceForProcedure(proc.code).length > 0).length}
              </p>
              <p className="text-sm text-green-700">Procedures with Evidence</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">
                {formatFileSize(evidenceFiles.reduce((total, file) => total + file.size, 0))}
              </p>
              <p className="text-sm text-purple-700">Total Size</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface ProcedureUploadAreaProps {
  procedureId: string
  onDrop: (files: File[], procedureId: string) => void
  isUploading: boolean
}

function ProcedureUploadArea({ procedureId, onDrop, isUploading }: ProcedureUploadAreaProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (files) => onDrop(files, procedureId),
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors duration-200 ${
        isDragActive 
          ? 'border-primary-400 bg-primary-50' 
          : isUploading
          ? 'border-yellow-400 bg-yellow-50'
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      
      {isUploading ? (
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="text-sm text-gray-600">Uploading...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <PaperClipIcon className="w-8 h-8 text-gray-400" />
          <p className="text-sm text-gray-600">
            {isDragActive 
              ? 'Drop files here...' 
              : 'Drag & drop files here, or click to select'
            }
          </p>
          <p className="text-xs text-gray-500">
            Supports: Images, PDF, Word documents (max 10MB)
          </p>
        </div>
      )}
    </div>
  )
}
