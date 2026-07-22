/**
 * Convert rupees (number) to integer paise.
 * Money is always stored as whole paise — never floats in the DB.
 */
const toPaise = (rupees) => Math.round(Number(rupees) * 100);

/** Convert paise integer to rupees (number with 2 decimals). */
const toRupees = (paise) => Number((Number(paise) / 100).toFixed(2));

/** Format paise for API responses. */
const moneyPayload = (paise) => ({
  paise: Number(paise),
  rupees: toRupees(paise),
});

module.exports = { toPaise, toRupees, moneyPayload };
