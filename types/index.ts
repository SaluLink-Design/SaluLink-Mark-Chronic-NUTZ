export interface ICDCode {
  code: string
  description: string
  condition: string
  system: 'cardiovascular' | 'endocrine_metabolic'
}

export interface Procedure {
  name: string
  code: string
  description: string
  coverage_count?: number
  is_diagnostic: boolean
}

export interface Medicine {
  name: string
  active_ingredient: string
  medicine_class: string
  strength: string
  cda_core_priority_saver: number
  cda_executive_comprehensive: number
  excluded_plans: string[]
  condition: string
}

export interface Condition {
  name: string
  system: 'cardiovascular' | 'endocrine_metabolic'
  icd_codes: ICDCode[]
  diagnostic_procedures: Procedure[]
  ongoing_procedures: Procedure[]
  medicines: Medicine[]
  specialist_coverage?: number
}

export interface TreatmentBasket {
  diagnostic: Procedure[]
  ongoing_management: Procedure[]
}

export interface EvidenceFile {
  id: string
  name: string
  type: string
  size: number
  url: string
  procedure_id: string
  uploaded_at: Date
}

export interface Case {
  id: string
  patient_notes: string
  conditions: Condition[]
  selected_icd_codes: ICDCode[]
  selected_treatments: {
    diagnostic: Procedure[]
    ongoing: Procedure[]
  }
  selected_medicines: Medicine[]
  evidence_files: EvidenceFile[]
  plan_type: 'core' | 'priority' | 'saver' | 'executive' | 'comprehensive' | 'keycare'
  created_at: Date
  updated_at: Date
  status: 'draft' | 'completed' | 'submitted'
}

export interface DiagnosisResult {
  condition: string
  confidence: number
  icd_codes: ICDCode[]
  suggested_treatments: TreatmentBasket
}

export interface AuthiResponse {
  success: boolean
  data?: any
  error?: string
}
