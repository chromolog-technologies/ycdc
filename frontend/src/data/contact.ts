/** Trivandrum clinic landlines (STD code 0471), main number first */
export const TRIVANDRUM_PHONES = ['2554545', '2444315', '4248545', '4252545'].map((number) => ({
  label: `0471 ${number}`,
  href: `tel:+91471${number}`,
}));
