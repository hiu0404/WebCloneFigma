import type {ReactElement} from 'react'
import type {Link} from 'react-router-dom'
export type ApplicationGroup = {anchor:string; label:string; links:{href:string;name:string}[]}
export function MicroscopeApplications(props:{groups:ApplicationGroup[];link?:typeof Link}): ReactElement|null
