import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './PublicDirectory.module.css'

type Directory = {
  route: '/' | '/san-pham'
  groups: { title: string; links: { href: string; name: string }[] }[]
}

function initialDirectory(route: Directory['route']) {
  const source = document.getElementById('ecolink-directory')?.textContent
  const data: Directory | null = source ? JSON.parse(source) : null
  return data?.route === route ? data : null
}

export function PublicDirectory({ route }: Pick<Directory, 'route'>) {
  const [data, setData] = useState(() => initialDirectory(route))
  useEffect(() => {
    if (data?.route === route) return
    const controller = new AbortController()
    fetch('/api/public/directory?path=' + encodeURIComponent(route), { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => { if (result?.route === route && !controller.signal.aborted) setData(result) })
      .catch(() => { /* The main product grid remains available offline. */ })
    return () => controller.abort()
  }, [route, data])
  if (!data || data.route !== route || !data.groups.some(group => group.links.length)) return null
  return <details className={styles.directory}>
    <summary>{route === '/' ? 'Tra cứu nhanh sản phẩm và tin tức' : 'Tra cứu toàn bộ sản phẩm'}</summary>
    {data.groups.map(({ title, links }) => links.length > 0 && <div key={title}>
      {data.groups.length > 1 && <h2>{title}</h2>}
      <ul>{links.map(({ href, name }) => <li key={href}><Link to={href}>{name}</Link></li>)}</ul>
    </div>)}
  </details>
}
