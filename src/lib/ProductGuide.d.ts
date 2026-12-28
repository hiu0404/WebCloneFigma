import type { ReactElement } from 'react'

type Pair = [string, string]
export type Guide = {
  manufacturer: string
  mpn?: string
  includeSku?: boolean
  mobileContact?: boolean
  inlineContact?: boolean
  category: string
  facts: Pair[]
  specs: Pair[]
  sections: Array<{ id: string, title: string, blocks: Array<{
    heading?: string, text?: string, table?: 'specs', columns?: Pair, rows?: Pair[], links?: Pair[]
  }> }>
}
export function GuideHeading(props: { title: string }): ReactElement
export function ProductGuide(props: { guide: Guide, contact: { phoneHref: string, phoneDisplay: string } }): ReactElement
