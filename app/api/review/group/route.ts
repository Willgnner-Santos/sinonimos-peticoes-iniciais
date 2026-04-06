import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { upsertGroupReview } from '@/lib/review-upserts'

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    await upsertGroupReview(payload)
    revalidatePath('/dashboard')
    revalidatePath('/groups')
    revalidatePath('/terms')
    revalidatePath('/texts')
    revalidatePath('/texts/[docId]/[coluna]', 'page')
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Erro ao salvar grupo.' },
      { status: 400 },
    )
  }
}
