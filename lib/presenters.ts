export function parsePipeList(value: string | null | undefined): string[] {
  return String(value || '')
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function columnLabel(value: string | null | undefined) {
  const v = String(value || '').toLowerCase()
  if (v === 'fato') return 'Fato'
  if (v === 'direito') return 'Direito'
  if (v === 'pedido') return 'Pedido'
  return value || '-'
}

export function decisionLabel(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'SINONIMO_ESTRITO') return 'Mesmo sentido'
  if (v === 'VARIANTE_MORFOLOGICA') return 'Variação do termo'
  if (v === 'RELACAO_ENTIDADE_CATEGORIA') return 'Exemplo e categoria'
  if (v === 'AMBIGUO') return 'Precisa validar'
  if (v === 'REJEITAR') return 'Não juntar'
  return value || '-'
}

export function priorityLabel(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'ALTA') return 'Revisar primeiro'
  if (v === 'MEDIA') return 'Pode esperar'
  return value || '-'
}

export function priorityHelper(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'ALTA') return 'Caso com sinais mais fortes do sistema.'
  if (v === 'MEDIA') return 'Caso menos urgente para a fila.'
  return ''
}

export function reviewStatusLabel(value: string | null | undefined) {
  const v = String(value || '').toLowerCase()
  if (v === 'pendente') return 'Pendente'
  if (v === 'aprovado') return 'Aprovado'
  if (v === 'reprovado') return 'Reprovado'
  if (v === 'ajustar') return 'Ajustar'
  return value || 'Pendente'
}

export function bucketLabel(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'APPROVED_AUTO') return 'Caso forte do sistema'
  if (v === 'FRONT_REVIEW') return 'Precisa validar'
  if (v === 'QUARANTINE') return 'Não sugerir troca'
  if (v === 'FRONT_READY') return 'Pronto para leitura'
  if (v === 'HEAVY_REVIEW') return 'Revisar com calma'
  return value || '-'
}

export function filterReasonLabel(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'APROVADO_SISTEMA') return 'O sistema viu sinais fortes para essa troca.'
  if (v === 'GROUP_SCORE_INTERMEDIARIO') return 'Parece boa, mas ainda vale conferência humana.'
  if (v === 'COSINE_INTERMEDIARIO') return 'Os termos parecem próximos, mas ainda pedem revisão.'
  if (v === 'NAO_AUTOAPLICAVEL') return 'Pode fazer sentido, mas não é seguro aplicar sem validação.'
  if (v === 'VARIANTE_BLOQUEADA') return 'O termo original está em uma faixa que o sistema prefere não trocar sozinho.'
  if (v === 'CANONICO_BLOQUEADO') return 'O termo sugerido não deve virar padrão sem revisão.'
  if (v === 'DECISAO_NAO_AUTO') return 'O sistema não considerou essa troca segura por padrão.'
  if (v === 'TERMO_IGUAL_CANONICO') return 'Os dois lados ficaram iguais, então não há troca útil.'
  return value || '-'
}

export function toneForDecision(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'REJEITAR') return 'danger' as const
  if (v === 'AMBIGUO' || v === 'RELACAO_ENTIDADE_CATEGORIA') return 'warning' as const
  return 'success' as const
}

export function toneForReviewStatus(value: string | null | undefined) {
  const v = String(value || '').toLowerCase()
  if (v === 'aprovado') return 'success' as const
  if (v === 'reprovado') return 'danger' as const
  if (v === 'ajustar') return 'warning' as const
  return 'warning' as const
}

export function toneForPriority(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  return v === 'ALTA' ? ('success' as const) : ('warning' as const)
}

export function toneForBucket(value: string | null | undefined) {
  const v = String(value || '').toUpperCase()
  if (v === 'APPROVED_AUTO' || v === 'FRONT_READY') return 'success' as const
  if (v === 'QUARANTINE') return 'danger' as const
  return 'warning' as const
}
