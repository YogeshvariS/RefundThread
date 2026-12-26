module.exports = function formatInr(paise) {
  if (!Number.isSafeInteger(paise)) throw new Error('Invalid paise');
  // Keep the decimal point out of the arithmetic, even at the safe integer limit.
  const digits = String(Math.abs(paise)).padStart(3, '0');
  const sign = paise < 0 ? '-' : '';
  return `INR ${sign}${digits.slice(0, -2)}.${digits.slice(-2)}`;
};
