import type { Product } from '../lib/adminStore'
import type { AdminCategory } from './categories'

export const histologyPath: string
export const histologyLabel: string
export const histologyTitle: string
export const histologyDescription: string
export const histologyIntro: string
export function histologyFilterUrl(slug: string): string
export function histologyNote(product: Product): string
export function histologyOnly(item: Pick<Product, 'id'>): boolean
export function pathologyOnly(item: Pick<Product, 'id' | 'equipmentScope'>): boolean
export function visibleEquipment(products: Product[], categories: AdminCategory[]): Product[]
