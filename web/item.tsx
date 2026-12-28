// Delar av en fråga som visas likadant i passet, i miniprovet och i genomgången efteråt.
import React from 'react';
import { groupOf, type Item } from '../src/core';
import { CHARTS, PASSAGES } from '../src/game/content';
import { ChartView } from './chart';

const passageOf = (item: Item) => ('passageId' in item && item.passageId ? PASSAGES.get(item.passageId) : undefined);
export const langOf = (item: Item): string | undefined => passageOf(item)?.lang;

/** Texten eller diagrammet som frågan handlar om. */
export function Source({ item }: { item: Item }) {
  const passage = passageOf(item);
  const chart = 'chartId' in item && item.chartId ? CHARTS.get(item.chartId) : undefined;
  if (!passage && !chart) return null;
  return (
    <div className="source">
      {passage && (
        <article className="passage" lang={passage.lang} data-testid="passage">
          <h3>{passage.title}</h3>
          {passage.text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
        </article>
      )}
      {chart && <ChartView chart={chart} />}
    </div>
  );
}

export const hasSource = (item: Item) => groupOf(item) !== null;

/** De två storheterna i Jämför storlekar. Korta ligger bredvid varandra, långa under varandra. */
export function Quantities({ item }: { item: Extract<Item, { delprov: 'KVA' }> }) {
  const short = Math.max(item.quantityI.length, item.quantityII.length) <= 12;
  return (
    <div className="card" data-testid="card">
      {item.premise && <p className="premise">{item.premise}</p>}
      <div className={short ? 'quantities side' : 'quantities'}>
        <div><span className="qlabel">I</span><span className="quantity" data-testid="q1">{item.quantityI}</span></div>
        <div><span className="qlabel">II</span><span className="quantity" data-testid="q2">{item.quantityII}</span></div>
      </div>
    </div>
  );
}

/** Mening med luckor. Efter svaret fylls luckorna med rätt ord, och ledtråden lyser upp om den är känd. */
export function MekSentence({ prompt, fill, clue }: { prompt: string; fill: string | null; clue?: string }) {
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <p className="mek">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {clue && p.includes(clue) ? <>{p.slice(0, p.indexOf(clue))}<mark>{clue}</mark>{p.slice(p.indexOf(clue) + clue.length)}</> : p}
          {i < parts.length - 1 && <span className={fill ? 'blank filled' : 'blank'}>{fill ? words[i] : ' '.repeat(8)}</span>}
        </React.Fragment>
      ))}
    </p>
  );
}

/** Själva frågan för alla sorter utom ord och jämförelser. fill = rätt ord i luckorna, efter svaret. */
export function Prompt({ item, fill = null, clue }: { item: Exclude<Item, { delprov: 'ORD' } | { delprov: 'KVA' }>; fill?: string | null; clue?: string }) {
  return (
    <>
      {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={fill} clue={clue} /> : <p lang={langOf(item)}>{item.prompt}</p>}
      {item.statements && (
        <ol className="statements">
          <li><b>(1)</b> {item.statements[0]}</li>
          <li><b>(2)</b> {item.statements[1]}</li>
        </ol>
      )}
      {item.delprov === 'NOG' && <p className="nog-help">Tillräcklig information för lösningen erhålls</p>}
    </>
  );
}
