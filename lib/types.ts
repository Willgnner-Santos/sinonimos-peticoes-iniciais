export type ReviewStatus = 'pendente' | 'aprovado' | 'reprovado' | 'ajustar'

export interface DashboardStats {
  pendingTerms: number
  pendingTexts: number
  approvedTerms: number
  approvedTexts: number
  rejectedTerms: number
  rejectedTexts: number
  adjustedTerms: number
  adjustedTexts: number
}

export interface GroupRow {
  grupo_id: string
  coluna: string
  termo_semente: string
  decision_llm: string
  confidence_llm: string
  group_score: number
  avg_cosine: number
  avg_jaccard: number | null
  avg_lexical: number | null
  canonical_term_sugerido: string | null
  candidate_terms_joined: string | null
  approved_variants_joined: string | null
  rejected_terms_joined: string | null
  ambiguous_terms_joined: string | null
  business_explanation: string | null
  technical_explanation: string | null
  front_priority: string | null
  review_status: string | null
  review_vote: string | null
  review_comment: string | null
  reviewed_by: string | null
  reviewed_at: string | null
}

export interface TermRow {
  job_id: string
  coluna: string
  term: string
  canonical_term: string
  decision: string
  confidence: string
  group_score: number
  avg_cosine: number
  avg_jaccard: number | null
  avg_lexical: number | null
  can_auto_apply: boolean
  business_explanation: string | null
  technical_explanation: string | null
  filter_bucket: string
  filter_reason: string
  front_candidate: boolean
  front_priority: string | null
  review_status: string | null
  review_vote: string | null
  review_comment: string | null
  reviewed_by: string | null
  reviewed_at: string | null
}

export interface TextRow {
  doc_id: number
  coluna: string
  front_bucket: string
  qtd_substituicoes: number
  qtd_termos_distintos: number
  termos_alterados: string | null
  termos_canonicos: string | null
  texto_original: string | null
  texto_analitico: string | null
  texto_analitico_marcado: string | null
  texto_canonico: string | null
  texto_canonico_marcado: string | null
  preview_original: string | null
  preview_canonico: string | null
  substituicoes_aplicadas_json: string | null
  front_candidate: boolean | null
  front_priority: string | null
  review_status: string | null
  review_vote: string | null
  review_comment: string | null
  reviewed_by: string | null
  reviewed_at: string | null
}

export interface QueryFilters {
  q?: string
  coluna?: string
  status?: string
  priority?: string
  decision?: string
  bucket?: string
  page?: number
  pageSize?: number
}
