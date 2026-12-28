import type { ReactElement } from 'react'

type Pair = [string, string]
export type Guide = {
  manufacturer: string
  mpn?: string
  category: string
  facts: Pair[]
  specs: Pair[]
  sections: Array<{ id: string, title: string, blocks: Array<{
    heading?: string, text?: string, table?: 'specs', columns?: Pair, rows?: Pair[], links?: Pair[]
  }> }>
}
export function ProductGuide(props: { guide: Guide }): ReactElement
