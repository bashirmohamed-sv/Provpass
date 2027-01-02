// Delar som kan slås av och på. Vad som krävs hos Cloudflare och Google står i docs/SERVER.md.
// Testet av konton slår på allt med KLYFTIG_KONTON=1.

/** Inloggning och sparade framsteg. Kräver Google-inloggning eller mejlkod på servern. */
export const ACCOUNTS = true;
/** Koder i mejlet. Styr bara texterna på webbplatsen: servern visar själv de sätt att logga in som fungerar. Kräver betalplanen. */
export const MAIL_CODES = process.env.KLYFTIG_KONTON === '1' || false;
