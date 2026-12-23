import { categories, type Category, type Material, type Note, type PricePoint } from '../features/materials/types'
import { quoteTotals } from '../features/quotes/quoteMath'
import type { Quote, QuoteStatus } from '../features/quotes/types'
import type { Session } from '../shared/store/session'

const names: Record<Category, string[]> = {
  Plate: ['A36 plate 1/4in', 'A36 plate 1/2in', 'A572 Gr50 plate 3/8in', 'A572 Gr65 plate 1/4in', 'Weathering plate 5/16in'],
  Bolt: ['Anchor bolt 1-3/4in', 'Anchor bolt 2-1/4in', 'Flange bolt 7/8in', 'Step bolt 5/8in', 'U-bolt 3/4in'],
  'Weld wire': ['Flux core wire .045', 'Flux core wire 1/16', 'Sub-arc wire 3/32', 'MIG wire .035', 'Metal core wire .052'],
  Coating: ['Zinc rich primer', 'Epoxy mastic', 'Urethane topcoat grey', 'Urethane topcoat brown', 'Cold galvanizing compound'],
  Accessory: ['Pole cap 18in', 'Grounding nut', 'Hand hole cover', 'Ladder clip', 'ID tag plate'],
}
const prefix: Record<Category, string> = { Plate: 'PL', Bolt: 'BT', 'Weld wire': 'WW', Coating: 'CT', Accessory: 'AC' }

function seedMaterials(): Material[] {
  let id = 0
  return categories.flatMap((category, c) =>
    names[category].map((name, i): Material => {
      id += 1
      const unit = category === 'Plate' || category === 'Weld wire' ? 'lb' : category === 'Coating' ? 'gal' : 'each'
      return {
        id,
        code: `${prefix[category]}-${String(i + 1).padStart(3, '0')}`,
        name,
        category,
        unit,
        price: Math.round((0.6 + c * 7.3 + i * 1.15) * 100) / 100,
        stock: (id * 137) % 900,
        updatedAt: new Date(Date.UTC(2026, 10, 1 + (id % 27))).toISOString(),
      }
    }),
  )
}

function seedQuotes(materials: Material[]): Quote[] {
  const customers = ['Northwind Power Co-op', 'Cedar Valley Utilities', 'Bluefield Grid', 'Harbor City Transit', 'Prairie Line Electric']
  const statuses: QuoteStatus[] = ['Draft', 'Sent', 'Won', 'Lost', 'Sent']
  return customers.map((customer, i) => {
    const lines = [materials[i], materials[i + 7]].map((m, j) => ({
      materialId: m.id, code: m.code, name: m.name, unit: m.unit, unitPrice: m.price, qty: (i + 2) * (j ? 24 : 850),
    }))
    return {
      id: i + 1,
      number: `Q-${1040 + i}`,
      customer,
      marginPct: 18,
      lines,
      status: statuses[i],
      total: quoteTotals(lines, 18).total,
      createdAt: new Date(Date.UTC(2026, 10, 3 + i * 5)).toISOString(),
    }
  })
}

export const users: Record<string, Session['user']> = {
  admin: { name: 'Asha (demo admin)', role: 'Admin', permissions: ['materials.write', 'materials.delete', 'quotes.write'] },
  viewer: { name: 'Ravi (demo viewer)', role: 'Viewer', permissions: [] },
}

export interface Database {
  materials: Material[]
  quotes: Quote[]
  notes: Record<number, Note[]>
  /** Ids are never reused, so an old draft can never point at a different material */
  lastMaterialId: number
}

const KEY = 'steeldesk-mock-db-v1'

function create(): Database {
  const materials = seedMaterials()
  return { materials, quotes: seedQuotes(materials), notes: {}, lastMaterialId: materials.length }
}

/** localStorage plays the database, so your changes survive a reload and are shared by tabs */
function load(): Database {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Database | null
    if (stored && Array.isArray(stored.materials) && Array.isArray(stored.quotes)) return stored
  } catch {
    // damaged storage: start again from the seed data
  }
  return create()
}

export let db = load()
export const reloadDb = () => { db = load() }
export const saveDb = () => localStorage.setItem(KEY, JSON.stringify(db))
export function resetDb() {
  localStorage.removeItem(KEY)
  db = create()
}

export function history(material: Material): PricePoint[] {
  return [5, 4, 3, 2, 1, 0].map((back) => ({
    date: new Date(Date.UTC(2026, 11 - back, 1)).toISOString(),
    // the newest point is always today's price
    price: Math.round(material.price * (back === 0 ? 1 : 1 - back * 0.018 + (back % 2) * 0.012) * 100) / 100,
  }))
}
