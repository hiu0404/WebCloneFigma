import { Link } from 'react-router-dom'
import { MicroscopeApplications, type ApplicationGroup } from '../lib/MicroscopeApplications'
import { ModelRow } from './ModelRow'

import type { Card } from '../lib/placements'

export function PlacementGroups({groups}:{groups?:ApplicationGroup[]}) {
  return groups?.length ? <MicroscopeApplications generic groups={groups} link={Link} /> : null
}

export function PlacementCards({cards,styles}:{cards:Card[];styles:Record<string,string>}) {
  return <>{cards.map(item=>
    <Link key={item.href} to={item.href} className={[styles.productcard,styles.equipmentCard].filter(Boolean).join(' ')}>
      {item.image && <img loading="lazy" alt={item.name} src={item.image} />}
      <div className={styles.productcardContent}>
        <h3>{item.name}</h3>
        <dl className={styles.equipmentMeta}>
          <ModelRow item={item}/>
          {item.brand && <div><dt>Hãng sản xuất</dt><dd>{item.brand}</dd></div>}
        </dl>
        <span className={styles.detailButton}>Xem chi tiết <b>→</b></span>
      </div>
    </Link>
  )}</>
}
