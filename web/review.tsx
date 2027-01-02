// Gå igenom dina svar: alla frågor i passet med facit och förklaring.
import React, { useState } from 'react';
import type { AnswerRecord, Item } from '../src/core';
import { DELPROV_INFO, examLabel, REPORT_LABEL, reportUrl, REVIEW } from '../src/game/copy';
import { MEK_CLUES } from '../src/game/lessons';
import { itemById, questionText, rightText } from '../src/game/review';
import { langOf, Prompt, Quantities, Source } from './item';
import { Cell } from './ui';

export function Review({ records }: { records: readonly AnswerRecord[] }) {
  const rows = records.map((record) => ({ record, item: itemById(record.itemId) })).filter((r): r is { record: AnswerRecord; item: Item } => !!r.item);
  if (rows.length === 0) return null;
  return (
    <section className="review" data-testid="review">
      <h2 className="section-title">{REVIEW.title}</h2>
      <p className="section-intro">{REVIEW.intro}</p>
      {rows.map(({ record, item }) => <Row key={item.id} record={record} item={item} />)}
    </section>
  );
}

function Row({ record, item }: { record: AnswerRecord; item: Item }) {
  // Innehållet ritas först när raden öppnas: långa texter och diagram annars i onödan.
  const [open, setOpen] = useState(false);
  const answered = record.choice !== undefined;
  return (
    <details className="review-row" onToggle={(e) => setOpen(e.currentTarget.open)} data-testid="review-row">
      <summary>
        <Cell cell={record.correct ? 'G' : 'X'} size={22} />
        <span className="review-title"><small>{DELPROV_INFO[item.delprov].title}</small><span lang={langOf(item)}>{questionText(item)}</span></span>
      </summary>
      {open && (
        <div className="review-body">
          <Source item={item} state="all" />
          {item.delprov === 'ORD' ? <p className="review-word">{item.word}</p>
            : item.delprov === 'KVA' ? <Quantities item={item} />
            : <div className="mc-prompt"><Prompt item={item} fill={item.delprov === 'MEK' ? item.options[item.answer] : null} clue={MEK_CLUES[item.id]} /></div>}
          <dl className="review-answers">
            {!record.correct && <div className="wrong"><dt>{REVIEW.yours}</dt><dd lang={langOf(item)}>{answered ? record.choice : REVIEW.none}</dd></div>}
            <div className="right"><dt>{record.correct ? 'Ditt svar är rätt' : REVIEW.right}</dt><dd lang={langOf(item)}>{rightText(item)}</dd></div>
          </dl>
          <p>{item.explanation}</p>
          {item.exam && <p className="origin">{examLabel(item.exam)}</p>}
          <a className="report" href={reportUrl(item.id)}>{REPORT_LABEL}</a>
        </div>
      )}
    </details>
  );
}
