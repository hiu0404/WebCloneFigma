import type {Microscope,MicroscopeCategory} from '../data/microscopes'
export function scopeSeo(path:string, rows:{brand?:string}[]): {heading:string; title:string; description:string}|undefined
export function scopeModel(item:{id?:string;model?:string}):string|undefined
export function scopeList(scopes:Microscope[],comparison:Microscope[],categories:MicroscopeCategory[],slug?:string):Microscope[]
