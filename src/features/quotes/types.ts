export type QuoteStatus = 'Draft' | 'Sent' | 'Won' | 'Lost'

export interface QuoteLine {
  materialId: number
  code: string
  name: string
  unit: string
  unitPrice: number
  qty: number
}

export interface NewQuote {
  customer: string
  marginPct: number
  lines: QuoteLine[]
}

export interface Quote extends NewQuote {
  id: number
  number: string
  status: QuoteStatus
  total: number
  createdAt: string
}
