// Vilka frågor som ingår i "prova på". Utan beroenden, så att bygget av hemsidan kan använda samma urval.

/** Ord som många har hört men är osäkra på: lockande att gissa, och klurigt nog att vilja se svaret. */
export const TRIAL_WORDS = ['ord-059', 'ord-038', 'ord-048', 'ord-014', 'ord-057', 'ord-203', 'ord-150', 'ord-171', 'ord-068', 'ord-012'];
export const TRIAL_KVA = ['kva-150', 'kva-003', 'kva-008'];
export const TRIAL_MEK = ['mek-159', 'mek-130', 'mek-045', 'mek-132', 'mek-101', 'mek-028', 'mek-102'];

/** Dagens nummer (hela dagar sedan 1970) för ett datum i lokal tid. */
export function dayIndex(y: number, m: number, d: number): number {
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
}

/** Ett ord, en mening och sist en jämförelse: från det man känner igen till det nya. */
export function trialIds(day: number): [string, string, string] {
  return [TRIAL_WORDS[day % TRIAL_WORDS.length], TRIAL_MEK[day % TRIAL_MEK.length], TRIAL_KVA[day % TRIAL_KVA.length]];
}
