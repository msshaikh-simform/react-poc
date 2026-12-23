import { z } from 'zod'

export const categories = ['Plate', 'Bolt', 'Weld wire', 'Coating', 'Accessory'] as const
export const units = ['lb', 'each', 'gal'] as const

// #region zod-schema
// One schema = validation rules AND the TypeScript type
export const materialSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z]{2}-\d{3}$/, 'Use 2 letters, dash, 3 digits (PL-001)'),
  name: z.string().trim().min(3, 'At least 3 characters').max(80, 'At most 80 characters'),
  category: z.enum(categories),
  unit: z.enum(units),
  price: z.number({ error: 'Enter a price' }).positive('Must be above 0').max(1_000_000, 'Too large')
    .multipleOf(0.01, 'At most 2 decimals'),
  stock: z.number({ error: 'Enter stock' }).int('Whole number').min(0, 'Cannot be negative').max(1_000_000, 'Too large'),
})

export type MaterialInput = z.infer<typeof materialSchema>
// #endregion zod-schema

// #region ts-types
export type Category = (typeof categories)[number] // union from a const array

export interface Material extends MaterialInput {
  id: number
  updatedAt: string
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export type SortKey = keyof Pick<Material, 'code' | 'name' | 'price' | 'stock'>
// #endregion ts-types

export interface PricePoint { date: string; price: number }
export interface Note { id: number; text: string; author: string }
