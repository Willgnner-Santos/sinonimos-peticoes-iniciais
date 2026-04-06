import 'server-only'
import { z } from 'zod'
import { getSchema, sql } from '@/lib/db'

const baseSchema = z.object({
  reviewStatus: z.enum(['pendente', 'aprovado', 'reprovado', 'ajustar']),
  reviewVote: z.string().max(30).default(''),
  reviewComment: z.string().max(4000).default(''),
  reviewedBy: z.string().max(200).default('negocio'),
})

const groupSchema = baseSchema.extend({
  grupoId: z.string().min(1),
})

const termSchema = baseSchema.extend({
  coluna: z.string().min(1),
  term: z.string().min(1),
})

const textSchema = baseSchema.extend({
  docId: z.coerce.number().int(),
  coluna: z.string().min(1),
})

function table(name: string) {
  const schema = getSchema()
  return `"${schema}".${name}`
}

function sanitizeReviewFields(data: z.infer<typeof baseSchema>) {
  if (data.reviewStatus === 'pendente') {
    return {
      vote: '',
      comment: '',
      reviewedBy: '',
      keepTimestamp: false,
    }
  }

  return {
    vote: data.reviewVote,
    comment: data.reviewComment,
    reviewedBy: data.reviewedBy,
    keepTimestamp: true,
  }
}

export async function upsertGroupReview(payload: unknown) {
  const data = groupSchema.parse(payload)
  const sanitized = sanitizeReviewFields(data)
  await sql(
    `
    INSERT INTO ${table('nlp_review_group_state')} (
      grupo_id, review_status, review_vote, review_comment, reviewed_by, reviewed_at
    )
    VALUES ($1, $2, $3, $4, $5, CASE WHEN $2 = 'pendente' THEN NULL ELSE NOW() END)
    ON CONFLICT (grupo_id)
    DO UPDATE SET
      review_status = EXCLUDED.review_status,
      review_vote = EXCLUDED.review_vote,
      review_comment = EXCLUDED.review_comment,
      reviewed_by = EXCLUDED.reviewed_by,
      reviewed_at = CASE WHEN EXCLUDED.review_status = 'pendente' THEN NULL ELSE NOW() END
    `,
    [data.grupoId, data.reviewStatus, sanitized.vote, sanitized.comment, sanitized.reviewedBy],
  )
}

export async function upsertTermReview(payload: unknown) {
  const data = termSchema.parse(payload)
  const sanitized = sanitizeReviewFields(data)
  await sql(
    `
    INSERT INTO ${table('nlp_review_term_state')} (
      coluna, term, review_status, review_vote, review_comment, reviewed_by, reviewed_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $3 = 'pendente' THEN NULL ELSE NOW() END)
    ON CONFLICT (coluna, term)
    DO UPDATE SET
      review_status = EXCLUDED.review_status,
      review_vote = EXCLUDED.review_vote,
      review_comment = EXCLUDED.review_comment,
      reviewed_by = EXCLUDED.reviewed_by,
      reviewed_at = CASE WHEN EXCLUDED.review_status = 'pendente' THEN NULL ELSE NOW() END
    `,
    [data.coluna, data.term, data.reviewStatus, sanitized.vote, sanitized.comment, sanitized.reviewedBy],
  )
}

export async function upsertTextReview(payload: unknown) {
  const data = textSchema.parse(payload)
  const sanitized = sanitizeReviewFields(data)
  await sql(
    `
    INSERT INTO ${table('nlp_review_text_state')} (
      doc_id, coluna, review_status, review_vote, review_comment, reviewed_by, reviewed_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $3 = 'pendente' THEN NULL ELSE NOW() END)
    ON CONFLICT (doc_id, coluna)
    DO UPDATE SET
      review_status = EXCLUDED.review_status,
      review_vote = EXCLUDED.review_vote,
      review_comment = EXCLUDED.review_comment,
      reviewed_by = EXCLUDED.reviewed_by,
      reviewed_at = CASE WHEN EXCLUDED.review_status = 'pendente' THEN NULL ELSE NOW() END
    `,
    [data.docId, data.coluna, data.reviewStatus, sanitized.vote, sanitized.comment, sanitized.reviewedBy],
  )
}
