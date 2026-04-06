import 'server-only'
import { unstable_noStore as noStore } from 'next/cache'
import { getSchema, sql } from '@/lib/db'
import type { DashboardStats, GroupRow, QueryFilters, TermRow, TextRow } from '@/lib/types'

function schemaTable(name: string) {
  const schema = getSchema()
  return `"${schema}".${name}`
}

function normalizeRequestedPage(filters: QueryFilters) {
  return Math.max(1, filters.page || 1)
}

function normalizePageSize(filters: QueryFilters) {
  return Math.min(50, Math.max(1, filters.pageSize || 20))
}

function resolvePage(total: number, requestedPage: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  return Math.min(Math.max(1, requestedPage), totalPages)
}

function buildSearchClause(
  fields: string[],
  q: string | undefined,
  params: unknown[],
) {
  if (!q?.trim()) return ''
  const value = `%${q.trim()}%`
  params.push(value)
  const index = params.length
  return ` AND (${fields.map((field) => `${field} ILIKE $${index}`).join(' OR ')})`
}

async function getDistinctValues(view: string, field: string, where = ' WHERE 1=1 ', params: unknown[] = []) {
  const rows = await sql<{ value: string | null }>(`
    SELECT DISTINCT ${field}::text AS value
    FROM ${view}
    ${where}
      AND ${field} IS NOT NULL
      AND ${field}::text <> ''
    ORDER BY 1
  `, params)

  return rows.map((row) => row.value).filter((value): value is string => Boolean(value))
}

function buildGroupsWhere(filters: QueryFilters, exclude: string[] = []) {
  const params: unknown[] = []
  let where = ' WHERE 1=1 '

  if (filters.coluna && !exclude.includes('coluna')) {
    params.push(filters.coluna)
    where += ` AND coluna = $${params.length}`
  }
  if (filters.priority && !exclude.includes('priority')) {
    params.push(filters.priority)
    where += ` AND front_priority = $${params.length}`
  }
  if (filters.decision && !exclude.includes('decision')) {
    params.push(filters.decision)
    where += ` AND decision_llm = $${params.length}`
  }
  where += buildSearchClause(
    ['grupo_id', 'termo_semente', 'canonical_term_sugerido', 'candidate_terms_joined', 'business_explanation'],
    exclude.includes('q') ? undefined : filters.q,
    params,
  )

  return { where, params }
}

function buildTermsWhere(filters: QueryFilters, exclude: string[] = []) {
  const params: unknown[] = []
  let where = ' WHERE 1=1 '

  if (filters.coluna && !exclude.includes('coluna')) {
    params.push(filters.coluna)
    where += ` AND coluna = $${params.length}`
  }
  if (filters.status && !exclude.includes('status')) {
    params.push(filters.status)
    where += ` AND review_status = $${params.length}`
  }
  if (filters.priority && !exclude.includes('priority')) {
    params.push(filters.priority)
    where += ` AND front_priority = $${params.length}`
  }
  if (filters.bucket && !exclude.includes('bucket')) {
    params.push(filters.bucket)
    where += ` AND filter_bucket = $${params.length}`
  }
  where += buildSearchClause(
    ['term', 'canonical_term', 'job_id', 'business_explanation', 'technical_explanation'],
    exclude.includes('q') ? undefined : filters.q,
    params,
  )

  return { where, params }
}

function buildTextsWhere(filters: QueryFilters, exclude: string[] = []) {
  const params: unknown[] = []
  let where = ' WHERE 1=1 '

  if (filters.coluna && !exclude.includes('coluna')) {
    params.push(filters.coluna)
    where += ` AND coluna = $${params.length}`
  }
  if (filters.status && !exclude.includes('status')) {
    params.push(filters.status)
    where += ` AND review_status = $${params.length}`
  }
  if (filters.priority && !exclude.includes('priority')) {
    params.push(filters.priority)
    where += ` AND front_priority = $${params.length}`
  }
  if (filters.bucket && !exclude.includes('bucket')) {
    params.push(filters.bucket)
    where += ` AND front_bucket = $${params.length}`
  }
  where += buildSearchClause(
    ['CAST(doc_id AS TEXT)', 'preview_original', 'preview_canonico', 'termos_alterados', 'termos_canonicos'],
    exclude.includes('q') ? undefined : filters.q,
    params,
  )

  return { where, params }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  noStore()
  const termsView = schemaTable('vw_nlp_front_terms')
  const textsView = schemaTable('vw_nlp_front_texts')

  const [stats] = await sql<DashboardStats>(`
    SELECT
      (SELECT COUNT(*)::int FROM ${termsView} WHERE review_status = 'pendente') AS "pendingTerms",
      (SELECT COUNT(*)::int FROM ${textsView} WHERE review_status = 'pendente') AS "pendingTexts",

      (SELECT COUNT(*)::int FROM ${termsView} WHERE review_status = 'aprovado') AS "approvedTerms",
      (SELECT COUNT(*)::int FROM ${textsView} WHERE review_status = 'aprovado') AS "approvedTexts",

      (SELECT COUNT(*)::int FROM ${termsView} WHERE review_status = 'reprovado') AS "rejectedTerms",
      (SELECT COUNT(*)::int FROM ${textsView} WHERE review_status = 'reprovado') AS "rejectedTexts",

      (SELECT COUNT(*)::int FROM ${termsView} WHERE review_status = 'ajustar') AS "adjustedTerms",
      (SELECT COUNT(*)::int FROM ${textsView} WHERE review_status = 'ajustar') AS "adjustedTexts"
  `)
  return stats
}

export async function getGroups(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_groups')
  const { where, params } = buildGroupsWhere(filters)

  const requestedPage = normalizeRequestedPage(filters)
  const pageSize = normalizePageSize(filters)
  const countRows = await sql<{ total: number }>(`SELECT COUNT(*)::int AS total FROM ${view} ${where}`, params)
  const total = countRows[0]?.total || 0
  const page = resolvePage(total, requestedPage, pageSize)
  const offset = (page - 1) * pageSize

  const pageParams = [...params, pageSize, offset]
  const rows = await sql<GroupRow>(`
    SELECT *
    FROM ${view}
    ${where}
    ORDER BY
      CASE front_priority WHEN 'ALTA' THEN 0 ELSE 1 END,
      group_score DESC,
      termo_semente ASC
    LIMIT $${pageParams.length - 1}
    OFFSET $${pageParams.length}
  `, pageParams)

  return { rows, total, page, pageSize }
}

export async function getGroupsFilterMeta(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_groups')

  const [colunas, priorities, decisions] = await Promise.all([
    (() => {
      const { where, params } = buildGroupsWhere(filters, ['coluna'])
      return getDistinctValues(view, 'coluna', where, params)
    })(),
    (() => {
      const { where, params } = buildGroupsWhere(filters, ['priority'])
      return getDistinctValues(view, 'front_priority', where, params)
    })(),
    (() => {
      const { where, params } = buildGroupsWhere(filters, ['decision'])
      return getDistinctValues(view, 'decision_llm', where, params)
    })(),
  ])

  return { colunas, priorities, decisions }
}

export async function getTerms(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_terms')
  const { where, params } = buildTermsWhere(filters)

  const requestedPage = normalizeRequestedPage(filters)
  const pageSize = normalizePageSize(filters)
  const countRows = await sql<{ total: number }>(`SELECT COUNT(*)::int AS total FROM ${view} ${where}`, params)
  const total = countRows[0]?.total || 0
  const page = resolvePage(total, requestedPage, pageSize)
  const offset = (page - 1) * pageSize

  const pageParams = [...params, pageSize, offset]
  const rows = await sql<TermRow>(`
    SELECT *
    FROM ${view}
    ${where}
    ORDER BY
      CASE front_priority WHEN 'ALTA' THEN 0 ELSE 1 END,
      group_score DESC,
      term ASC
    LIMIT $${pageParams.length - 1}
    OFFSET $${pageParams.length}
  `, pageParams)

  return { rows, total, page, pageSize }
}

export async function getTermsFilterMeta(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_terms')

  const [colunas, statuses, priorities, buckets] = await Promise.all([
    (() => {
      const { where, params } = buildTermsWhere(filters, ['coluna'])
      return getDistinctValues(view, 'coluna', where, params)
    })(),
    (() => {
      const { where, params } = buildTermsWhere(filters, ['status'])
      return getDistinctValues(view, 'review_status', where, params)
    })(),
    (() => {
      const { where, params } = buildTermsWhere(filters, ['priority'])
      return getDistinctValues(view, 'front_priority', where, params)
    })(),
    (() => {
      const { where, params } = buildTermsWhere(filters, ['bucket'])
      return getDistinctValues(view, 'filter_bucket', where, params)
    })(),
  ])

  return { colunas, statuses, priorities, buckets }
}

export async function getTexts(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_texts')
  const { where, params } = buildTextsWhere(filters)

  const requestedPage = normalizeRequestedPage(filters)
  const pageSize = normalizePageSize(filters)
  const countRows = await sql<{ total: number }>(`SELECT COUNT(*)::int AS total FROM ${view} ${where}`, params)
  const total = countRows[0]?.total || 0
  const page = resolvePage(total, requestedPage, pageSize)
  const offset = (page - 1) * pageSize

  const pageParams = [...params, pageSize, offset]
  const rows = await sql<TextRow>(`
    SELECT *
    FROM ${view}
    ${where}
    ORDER BY
      CASE front_priority WHEN 'ALTA' THEN 0 ELSE 1 END,
      qtd_substituicoes DESC,
      doc_id ASC
    LIMIT $${pageParams.length - 1}
    OFFSET $${pageParams.length}
  `, pageParams)

  return { rows, total, page, pageSize }
}

export async function getTextsFilterMeta(filters: QueryFilters) {
  noStore()
  const view = schemaTable('vw_nlp_front_texts')

  const [colunas, statuses, priorities, buckets] = await Promise.all([
    (() => {
      const { where, params } = buildTextsWhere(filters, ['coluna'])
      return getDistinctValues(view, 'coluna', where, params)
    })(),
    (() => {
      const { where, params } = buildTextsWhere(filters, ['status'])
      return getDistinctValues(view, 'review_status', where, params)
    })(),
    (() => {
      const { where, params } = buildTextsWhere(filters, ['priority'])
      return getDistinctValues(view, 'front_priority', where, params)
    })(),
    (() => {
      const { where, params } = buildTextsWhere(filters, ['bucket'])
      return getDistinctValues(view, 'front_bucket', where, params)
    })(),
  ])

  return { colunas, statuses, priorities, buckets }
}

export async function getTextDetail(docId: number, coluna: string) {
  noStore()
  const view = schemaTable('vw_nlp_front_texts')
  const rows = await sql<TextRow>(`
    SELECT *
    FROM ${view}
    WHERE doc_id = $1 AND coluna = $2
    LIMIT 1
  `, [docId, coluna])
  return rows[0] || null
}
