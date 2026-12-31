// Frivilligt konto: när Klyftan frågar "Vill du spara det här?" och alla texter om kontot. Delas av webben och appen.
import type { PlayerState } from '../core';

/** Räknaren i tipCounts för "Senare". */
export const LATER_TIP = 'spara-senare';
/** Klyftan frågar första speldagen, sedan efter 3, 7 och 20 speldagar. Därefter aldrig igen. Inloggning finns alltid i menyn. */
const ASK_AFTER_DAYS = [1, 3, 7, 20];

export function shouldAskSave(player: PlayerState, loggedIn: boolean): boolean {
  if (loggedIn) return false;
  const day = ASK_AFTER_DAYS[player.tipCounts[LATER_TIP] ?? 0];
  return day !== undefined && player.playedDays.length >= day;
}

/** Google släpper inte in någon från webbläsaren som är inbyggd i till exempel Instagram eller TikTok. */
export const isInAppBrowser = (ua: string): boolean => /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|; wv\)/i.test(ua);

export const validEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v.trim());
/** Bara siffrorna, högst sex. "482 913" och "482913" är samma kod. */
export const cleanCode = (v: string): string => v.replace(/\D/g, '').slice(0, 6);

export const ACCOUNT = {
  login: 'Logga in',
  mine: 'Mitt konto',
  askTitle: 'Vill du spara det här?',
  ask: 'Då finns allt kvar om du byter mobil eller fortsätter på datorn.',
  askAgain: (days: number) => `Du har spelat ${days} dagar. Vill du spara det, så att det inte försvinner?`,
  welcome: 'Logga in så hämtar jag dina framsteg.',
  mail: 'Fortsätt med mejl',
  later: 'Senare',
  or: 'eller',
  emailLabel: 'Din mejladress',
  noPassword: 'Du får en kod i ett mejl. Inget lösenord behövs.',
  sendCode: 'Skicka koden',
  sending: 'Skickar …',
  codeLabel: 'Koden i mejlet',
  codeSent: (email: string) => `Jag har mejlat en kod till ${email}. Den syns i mejlets rubrik.`,
  codeHelp: 'Kommer inget? Titta i skräpposten, eller skicka en ny kod.',
  newCode: 'Skicka en ny kod',
  otherEmail: 'Byt adress',
  done: 'Sparat! Nu kan du fortsätta på vilken enhet som helst.',
  terms: 'Du behöver ha fyllt 13 år. Vi sparar din mejladress och dina framsteg.',
  privacy: 'Läs hur vi hanterar uppgifter',
  saved: 'Dina framsteg sparas i kontot.',
  saving: 'Sparar …',
  offline: 'Inget nät just nu. Framstegen sparas i kontot när du är uppkopplad igen.',
  logout: 'Logga ut',
  logoutText: 'Framstegen finns kvar i kontot men tas bort från den här enheten.',
  logoutWait: 'De senaste svaren har inte hunnit sparas i kontot. Vänta tills du har nät och försök igen.',
  export: 'Hämta mina uppgifter',
  remove: 'Ta bort kontot',
  removeAsk: 'Ta bort kontot? Mejladressen och framstegen raderas från Klyftig och går inte att få tillbaka. Framstegen på den här enheten finns kvar.',
  removeYes: 'Ja, ta bort kontot',
  cancel: 'Avbryt',
  removed: 'Kontot är borttaget.',
  back: 'Till startsidan',
} as const;

/** Vad som gick fel, i klartext. Koderna kommer från server/account.mjs. */
export const ACCOUNT_ERRORS: Record<string, string> = {
  email: 'Adressen ser inte rätt ut. Kontrollera stavningen.',
  code: 'Koden stämmer inte. Kontrollera siffrorna och försök igen.',
  code_expired: 'Koden fungerar inte längre. Skicka en ny.',
  too_many: 'Det har skickats många koder nu. Vänta en timme och försök igen.',
  mail_failed: 'Mejlet gick inte att skicka. Försök igen om en stund.',
  google: 'Det gick inte att logga in med Google. Försök igen om en stund.',
  use_code: 'Adressen har redan ett konto. Logga in med mejl den här gången.',
  no_way: 'Det går inte att logga in här. Öppna klyftig.app direkt i Safari eller Chrome. Har du en annonsblockerare kan du behöva stänga av den för Klyftig.',
  offline: 'Det gick inte att nå Klyftig. Kontrollera nätet och försök igen.',
};
export const accountError = (code: string): string => ACCOUNT_ERRORS[code] ?? 'Något gick fel. Försök igen om en stund.';
