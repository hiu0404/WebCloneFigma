export type VitroAntibody = {
  fullName: string
  name: string
  clone: string
  type: string
}

// Panel PDFs list the clone in the final parentheses after the marker name.
// Product codes and pack sizes are not inferred from that name.
export function parseVitroAntibody(fullName: string): VitroAntibody {
  const finalGroup = fullName.match(/\s*\(([^()]*)\)\s*$/)
  if (!finalGroup || finalGroup.index === undefined) return { fullName, name: fullName, clone: '', type: '' }
  const name = fullName.slice(0, finalGroup.index).trim()
  if (!name) return { fullName, name: fullName, clone: '', type: '' }
  const value = finalGroup[1].trim()
  if (/^polyclonal$/i.test(value)) return { fullName, name, clone: '', type: 'Đa dòng' }
  return { fullName, name, clone: value, type: '' }
}
