import type { AnswerRecord, Delprov, Item, PlayerState } from '../core';
import { ALL_ITEMS } from './content';

// Strategikort: korta tips (under en minut att läsa) som låses upp när spelaren har gjort
// samma typ av fel tre gånger. Typen är ett ämne (en tagg på uppgiften) om det finns ett kort
// för det, annars delprovet som helhet. Texterna är skrivna för Provpass.

export interface StrategyCard {
  id: string;
  delprov: Delprov;
  /** Ämne (tagg på uppgiften). Saknas = kortet gäller hela delprovet. */
  tag?: string;
  title: string;
  text: string;
}

/** Så många fel av samma typ innan kortet låses upp. */
export const STRATEGY_UNLOCK_ERRORS = 3;

export const STRATEGY_CARDS: StrategyCard[] = [
  { id: 'ord', delprov: 'ORD', title: 'Dela upp ordet',
    text: 'Känner du inte igen ordet, leta efter delar du känner igen. Förled som o‑, miss‑ och van‑ vänder ofta betydelsen, och efterled som ‑bar, ‑lös och ‑het säger vilken sorts ord det är. Pröva sedan varje alternativ i en mening: "Han var mycket …". Det alternativ som låter rimligast är ofta rätt.' },
  { id: 'mek', delprov: 'MEK', title: 'Leta efter signalorden',
    text: 'Läs hela meningen innan du tittar på alternativen. Ord som men, trots, däremot och i stället visar att något vänder. Eftersom, därför och alltså visar orsak och följd. Bestäm själv vad som borde stå i luckan, och välj sedan det alternativ som ligger närmast.' },
  { id: 'las', delprov: 'LÄS', title: 'Svaret ska stå i texten',
    text: 'Välj inte det som låter klokast, utan det som texten faktiskt säger. Läs frågan först, så vet du vad du letar efter. Felaktiga alternativ är ofta sanna i allmänhet men står inte i texten, eller säger nästan samma sak som texten men med ett ord som ändrar betydelsen.' },
  { id: 'elf', delprov: 'ELF', title: 'Samma betydelse, andra ord',
    text: 'Rätt svar använder sällan exakt samma ord som texten. Det säger samma sak med andra ord. Var misstänksam mot alternativ som upprepar ord från texten men ändrar innebörden. Fastnar du på ett ord, läs meningen runt det: sammanhanget räcker oftast.' },
  { id: 'kva', delprov: 'KVA', title: 'Pröva med olika tal',
    text: 'När en storhet innehåller en variabel: sätt in flera olika tal. Pröva 0, 1, ett negativt tal och ett bråk som 1/2. Blir I ibland större och ibland mindre än II är svaret "Kan inte avgöras". Ett enda exempel räcker inte för att säga att I alltid är större.' },
  { id: 'kva-villkor', delprov: 'KVA', tag: 'villkor', title: 'Läs villkoret noga',
    text: 'Villkoret ovanför storheterna begränsar vilka tal du får pröva. Står det x > 0 är negativa tal och noll uteslutna, men bråk mellan 0 och 1 är tillåtna, och de beter sig ofta annorlunda: (1/2)² är mindre än 1/2. Pröva alltid ett tal mellan 0 och 1 när det är tillåtet.' },
  { id: 'xyz', delprov: 'XYZ', title: 'Uppskatta först',
    text: 'Gör en snabb uppskattning innan du räknar exakt. Ofta kan du stryka två alternativ direkt för att de är orimligt stora eller små. Räkna sedan, och kontrollera att svaret ligger nära uppskattningen. Fastnar du: sätt in alternativen i uppgiften och se vilket som stämmer.' },
  { id: 'xyz-procent', delprov: 'XYZ', tag: 'procent', title: 'Förändringsfaktor',
    text: 'En ökning med 20 procent är samma sak som att multiplicera med 1,2. En minskning med 20 procent är att multiplicera med 0,8. Två förändringar i rad multipliceras: +20 procent och sedan −20 procent ger 1,2 · 0,8 = 0,96, alltså 4 procent mindre än från början, inte samma som förut.' },
  { id: 'xyz-geometri', delprov: 'XYZ', tag: 'geometri', title: 'Rita figuren',
    text: 'Rita en enkel skiss och skriv ut alla mått du vet, även de som följer av andra. Leta efter rätvinkliga trianglar: där gäller Pythagoras sats, a² + b² = c². Vinkelsumman i en triangel är 180 grader och i en fyrhörning 360 grader.' },
  { id: 'nog', delprov: 'NOG', title: 'Räkna inte ut svaret',
    text: 'Du behöver bara avgöra om det går att räkna ut, inte vad svaret blir. Pröva (1) ensamt. Pröva sedan (2) ensamt, och glöm under tiden vad (1) sa. Räcker ingen av dem ensam: pröva båda tillsammans. Det är vanligt att tro att båda behövs när det egentligen räcker med det ena.' },
  { id: 'dtk', delprov: 'DTK', title: 'Rubrik och enhet först',
    text: 'Läs rubriken, axlarna och enheten innan du läser frågan. Står det "tusental" betyder 12 alltså 12 000. Kontrollera vilket år, vilken grupp eller vilken serie frågan gäller. Många fel beror på att man läser av rätt värde i fel kolumn.' },
  { id: 'dtk-procent', delprov: 'DTK', tag: 'procent', title: 'Procent och procentenheter',
    text: 'Om en andel går från 20 till 25 procent har den ökat med 5 procentenheter, men med 25 procent (5 är en fjärdedel av 20). Läs noga om frågan gäller procent eller procentenheter. För att räkna ut en procentuell förändring: dela skillnaden med det gamla värdet.' },
  { id: 'dtk-karta', delprov: 'DTK', tag: 'karta', title: 'Grannar på kartan',
    text: 'Två kommuner gränsar till varandra när de har en gemensam gränslinje. Gå runt kommunens kant och räkna upp varje kommun du passerar. Glöm inte kanterna högst upp och längst ned, och räkna inte med kommunen själv när frågan gäller grannarna.' },
];

const ITEM_BY_ID = new Map<string, Item>(ALL_ITEMS.map((i) => [i.id, i]));

/** Kortet som ett fel på uppgiften räknas mot: ämneskortet om det finns, annars delprovets kort. */
export function cardFor(item: Item): StrategyCard | undefined {
  const tags = item.tags;
  return (
    STRATEGY_CARDS.find((c) => c.delprov === item.delprov && c.tag !== undefined && tags.includes(c.tag)) ??
    STRATEGY_CARDS.find((c) => c.delprov === item.delprov && c.tag === undefined)
  );
}

export function cardById(id: string): StrategyCard | undefined {
  return STRATEGY_CARDS.find((c) => c.id === id);
}

/** Räknar felen i ett avslutat pass och låser upp kort som har nått gränsen. */
export function applyStrategy(state: PlayerState, records: readonly AnswerRecord[], items: ReadonlyMap<string, Item> = ITEM_BY_ID): { state: PlayerState; unlocked: StrategyCard[] } {
  const errors = { ...state.strategy.errors };
  const unlockedIds = [...state.strategy.unlocked];
  const unlocked: StrategyCard[] = [];
  for (const r of records) {
    if (r.correct) continue;
    const item = items.get(r.itemId);
    const card = item && cardFor(item);
    if (!card) continue;
    errors[card.id] = (errors[card.id] ?? 0) + 1;
    if (errors[card.id] >= STRATEGY_UNLOCK_ERRORS && !unlockedIds.includes(card.id)) {
      unlockedIds.push(card.id);
      unlocked.push(card);
    }
  }
  return { state: { ...state, strategy: { errors, unlocked: unlockedIds } }, unlocked };
}
