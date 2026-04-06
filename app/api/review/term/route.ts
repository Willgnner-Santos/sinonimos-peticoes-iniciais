import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { upsertTermReview } from '@/lib/review-upserts'

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    await upsertTermReview(payload)
    revalidatePath('/dashboard')
    revalidatePath('/groups')
    revalidatePath('/terms')
    revalidatePath('/texts')
    revalidatePath('/texts/[docId]/[coluna]', 'page')
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Erro ao salvar termo.' },
      { status: 400 },
    )
  }
}
