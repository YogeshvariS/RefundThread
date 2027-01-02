// Do not infer identity from placeholders, masked IDs, dates or the order itself.
export function unusableReference(value: string, order?: string) {
  const key = value.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return /^(?:NA|NONE|NIL|UNKNOWN|PENDING|NOTAVAILABLE|NOTAPPLICABLE|NULL|TBD|0+|X{3,}\d*)$/.test(key) ||
    /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}$/.test(value) ||
    (!!order && key === order.toUpperCase().replace(/[^A-Z0-9]/g, ''))
}
