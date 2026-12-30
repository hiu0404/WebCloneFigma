import type {ReactElement} from 'react'
import type {Link} from 'react-router-dom'
export type Shortcut = {href:string;label:string;count:number}
export type ApplicationGroup = {anchor:string; label:string; links:{href:string;name:string;badge?:string}[]}
export function MicroscopeApplications(props:{generic?:boolean;groups:ApplicationGroup[];quick?:Shortcut[];techniques?:ApplicationGroup['links'];link?:typeof Link}): ReactElement|null
