import { publicCode } from '../lib/catalogDisplay'

import { scopeModel } from '../lib/microscopeCatalog.js'
export function ModelRow({item,chemical}: {item: {model?: string; sku?: string}; chemical?: boolean}) {
  const model = publicCode(scopeModel(item))
  const code = publicCode(item.sku)
  if (!model && !code) return null
  return <>{model && <div><dt>Model</dt><dd>{model}</dd></div>}
    {code && code !== model && (!model || chemical) && <div><dt>{chemical ? 'Mã REF' : 'Mã sản phẩm'}</dt><dd>{code}</dd></div>}</>
}
