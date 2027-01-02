// Riktiga uppgifter från högskoleproven 2013–2026: ord, jämförelser, matteproblem och Räcker informationen?.
// Studera.nu (UHR) tillåter fri användning av provfrågor utan upphovsskyddat material, se docs/PROVFRAGOR.md.
// Frågor och facit ligger i hp-source.json. Förklaringar och svårighet är skrivna för Klyftig (hp-*-notes.ts).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { KvaAnswer, KvaItem, McItem, OrdItem } from '../src/core/types';
import { NOG_OPTIONS } from '../src/core/types';
import { HP_KVA_NOTES } from './hp-kva-notes';
import { HP_NOG_NOTES } from './hp-nog-notes';
import { HP_ORD_NOTES } from './hp-ord-notes';
import { HP_XYZ_NOTES } from './hp-xyz-notes';

/** Första dagen då frågorna får komma i dagens pass. */
export const HP_SINCE = '2027-01-01';
/** Proven från 2025 och framåt lades in senare. Gamla dagspussel får inte ändras, så varje påfyllning har en egen dag. */
const SINCE_BY_YEAR: Record<string, string> = { 25: '2027-01-03', 26: '2027-01-03' };

type Raw =
  | { id: string; part: 'ORD'; word: string; options: string[]; answer: number }
  | { id: string; part: 'KVA'; premise: string; I: string; II: string; answer: KvaAnswer }
  | { id: string; part: 'XYZ'; prompt: string; options: string[]; answer: number }
  | { id: string; part: 'NOG'; prompt: string; statements: [string, string]; answer: number };

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '−': '⁻', '(': '⁽', ')': '⁾', a: 'ᵃ', b: 'ᵇ', k: 'ᵏ', m: 'ᵐ', n: 'ⁿ', x: 'ˣ', y: 'ʸ' };
const SUB: Record<string, string> = { '1': '₁', '2': '₂', '3': '₃' };
const SUPS = Object.values(SUP).join('');

const lift = (text: string, table: Record<string, string>) =>
  [...text.replace(/\s/g, '')].map((c) => {
    if (!table[c]) throw new Error(`hp.ts: tecknet "${c}" i "${text}" går inte att höja eller sänka`);
    return table[c];
  }).join('');

/** Innehållet i en klammer, med start på tecknet {. Klamrar får ligga i varandra. */
function braces(s: string, start: number): [string, number] {
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '{') depth++;
    if (s[i] === '}' && --depth === 0) return [s.slice(start + 1, i), i + 1];
  }
  throw new Error(`hp.ts: klammer saknas i "${s}"`);
}

/** frac{a}{b} blir a/b, med parentes där det annars kan missförstås. */
function fractions(s: string): string {
  const at = s.indexOf('frac{');
  if (at < 0) return s;
  const [num, mid] = braces(s, at + 4);
  const [den, end] = braces(s, mid);
  let top = fractions(num).trim();
  // Täljaren har redan parentes runt sig.
  if (/^\([^()]*\)$/.test(top)) top = top.slice(1, -1);
  const bottom = fractions(den).trim();
  const simpleTop = /^−?[^+−·/<>=]+$/.test(top) || /^[0-9a-z]+\([^()]*\)$/.test(top);
  const simpleBottom = /^(\d[\d ,]*|[a-zA-Z]|[a-zA-Z]\(−?\d+\))$/.test(bottom) || new RegExp(`^\\([^()]*\\)[${SUPS}]+$`).test(bottom) || new RegExp(`^[a-z0-9]+[${SUPS}]+$`).test(bottom) && /^(\d+|[a-z])[^a-z0-9]+$/.test(bottom);
  const rest = fractions(s.slice(end));
  let frac = `${simpleTop ? top : `(${top})`}/${simpleBottom ? bottom : `(${bottom})`}`;
  // (2/3)x, inte 2/3x.
  if (/^[a-z(]/.test(rest)) frac = `(${frac})`;
  return s.slice(0, at) + frac + rest;
}

/** Provets formler som vanlig text: potenser som x², bråk som 1/3 och jämna mellanrum kring räknetecken. */
export function plain(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\^\{([^}]*)\}/g, (_, t: string) => lift(t, SUP)).replace(/_\{([^}]*)\}/g, (_, t: string) => lift(t, SUB));
  s = s.replace(/\^(\d)/g, (_, t: string) => lift(t, SUP));
  // Tankstreck som används som minustecken.
  s = s.replace(/(?<![A-Za-zåäöÅÄÖ]{3}) – /g, ' − ').replace(/(^|[\s(=<>])–(?=[a-z0-9(])/g, '$1−');
  s = fractions(s);
  s = s.replace(/ *([·=<>≠]) */g, ' $1 ').replace(/ *\+ */g, ' + ');
  // Minus: mellanrum mellan två led, inget efter ett tecken.
  s = s.replace(/ *− */g, (m, i: number) => {
    const before = s.slice(0, i);
    const operand = new RegExp(`(\\d|\\)|[${SUPS}₁₂₃%]|(^|[^A-Za-zåäöÅÄÖ])([a-zA-Z]|[abckmnpxyz]{2,3})|\\d[a-z]+)$`).test(before);
    if (operand) return ' − ';
    return `${m.startsWith(' ') ? ' ' : ''}−`;
  });
  return s
    .replace(/([a-zåäö)\d])\.([A-ZÅÄÖ])/g, '$1. $2')
    .replace(/([a-zåäö]),([a-zåäö]{2})/g, '$1, $2')
    .replace(/ {2,}/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/ ([.,?;)])/g, '$1')
    .replace(/\( /g, '(')
    .replace(/· (−\d+\/\d+)/g, '· ($1)')
    .trim();
}

const RAW: Raw[] = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'hp-source.json'), 'utf8'));

/** "13b-3-01" → "13b". */
const examOf = (id: string) => id.split('-')[0];

export interface HpItems { ord: OrdItem[]; kva: KvaItem[]; mc: McItem[]; errors: string[] }

export function hpItems(): HpItems {
  const out: HpItems = { ord: [], kva: [], mc: [], errors: [] };
  const seen = new Set<string>();
  for (const q of RAW) {
    if (seen.has(q.id)) out.errors.push(`${q.id}: provfrågan finns två gånger`);
    seen.add(q.id);
    const notes = q.part === 'ORD' ? HP_ORD_NOTES[q.word] : { KVA: HP_KVA_NOTES, XYZ: HP_XYZ_NOTES, NOG: HP_NOG_NOTES }[q.part][q.id];
    if (!notes) {
      out.errors.push(`${q.id}: förklaring saknas i hp-${q.part.toLowerCase()}-notes.ts`);
      continue;
    }
    const [difficulty, note] = notes;
    const base = { id: `hp-${q.id}`, difficulty, tags: [q.part.toLowerCase(), 'prov'], since: SINCE_BY_YEAR[q.id.slice(0, 2)] ?? HP_SINCE, exam: examOf(q.id) };
    if (q.part === 'ORD') {
      const word = q.word;
      out.ord.push({ ...base, delprov: 'ORD', word, options: q.options as OrdItem['options'], answer: q.answer, explanation: `${word[0].toUpperCase()}${word.slice(1)} betyder ${q.options[q.answer]}. ${note}` });
    } else if (q.part === 'KVA') {
      out.kva.push({ ...base, delprov: 'KVA', premise: plain(q.premise), quantityI: plain(q.I), quantityII: plain(q.II), answer: q.answer, explanation: note });
    } else if (q.part === 'XYZ') {
      out.mc.push({ ...base, delprov: 'XYZ', prompt: plain(q.prompt), options: q.options.map(plain), answer: q.answer, explanation: note });
    } else {
      out.mc.push({ ...base, delprov: 'NOG', prompt: plain(q.prompt), statements: q.statements.map(plain) as [string, string], options: [...NOG_OPTIONS], answer: q.answer, explanation: note });
    }
  }
  return out;
}
