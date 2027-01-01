export function parseAmount(text: string) {
  if (!/^\d{1,14}(\.\d{1,2})?$/.test(text.trim())) throw Error('Enter rupees with up to two decimal places.')
  const [whole, part = ''] = text.trim().split('.')
  const paise = Number(whole + part.padEnd(2, '0'))
  if (!Number.isSafeInteger(paise) || paise < 1) throw Error('Enter a positive amount within the safe range.')
  return paise
}
