/** Trivandrum clinic landlines (STD code 0471), main number first */
export const TRIVANDRUM_PHONES = ['2554545', '2444315', '4248545', '4252545'].map((number) => ({
  label: `0471 ${number}`,
  href: `tel:+91471${number}`,
}));

/** WhatsApp number of each branch, in wa.me format */
const BRANCH_WHATSAPP = {
  trivandrum: '919895350049',
  bangalore: '918884254545',
};

/** WhatsApp chat link for a branch. Anything other than "bangalore" goes to Trivandrum, the main clinic. */
export const branchWhatsAppUrl = (branch: string | null | undefined, message: string): string => {
  const number = branch === 'bangalore' ? BRANCH_WHATSAPP.bangalore : BRANCH_WHATSAPP.trivandrum;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};
