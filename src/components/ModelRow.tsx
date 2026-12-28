import { publicCode } from '../lib/catalogDisplay'

export function ModelRow({item,chemical}: {item: {model?: string; sku?: string}; chemical?: boolean}) {
  const model = publicCode(item.model)
  const code = publicCode(item.sku)
  if (!model && !code) return null
  return <>{model && <div><dt>Model</dt><dd>{model}</dd></div>}
    {code && code !== model && (!model || chemical) && <div><dt>{chemical ? 'Mã REF' : 'Mã sản phẩm'}</dt><dd>{code}</dd></div>}</>
}
