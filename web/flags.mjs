// Det som är byggt men inte påslaget än. Ändra till true när det är inställt i Cloudflare (docs/SERVER.md).
// Testerna slår på det med KLYFTIG_KONTON=1.

/** Inloggning och sparade framsteg. Kräver Google-inloggning eller mejlkod på servern. */
export const ACCOUNTS = process.env.KLYFTIG_KONTON === '1' || false;
/** Koder i mejlet. Styr bara texterna på webbplatsen: servern visar själv de sätt att logga in som fungerar. Kräver betalplanen. */
export const MAIL_CODES = process.env.KLYFTIG_KONTON === '1' || false;
