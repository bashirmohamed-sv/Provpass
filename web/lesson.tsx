// Klyftans lektion i webbversionen: samma innehåll som i appen (src/game/lessons.ts).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Delprov } from '../src/core';
import { DELPROV_INFO } from '../src/game/copy';
import { box, fruit } from '../src/game/art';
import { hintFor, LESSON_TEXT, LESSONS, type Plate, type Scene } from '../src/game/lessons';
import { Guide, Icon, Pic, revealAboveSheet, vibrate } from './ui';

type Mark = 'right' | 'wrong' | undefined;

function PlateView({ plate }: { plate: Plate }) {
  if (plate === 'låda') return <Pic picture={box()} width={88} />;
  if (typeof plate === 'number') return <span className="fruits" role="img" aria-label={`${plate} apelsiner`}>{Array.from({ length: plate }, (_, i) => <Pic key={i} picture={fruit()} width={32} />)}</span>;
  return <span>{plate.text}</span>;
}

/** Bilden i en övning. Går det att trycka i den är delarna knappar. */
function SceneView({ scene, done, mark, onTap }: { scene: Scene; done: boolean; mark: (i: number) => Mark; onTap: (i: number) => void }) {
  const cls = (base: string, i: number) => [base, mark(i)].filter(Boolean).join(' ');
  switch (scene.t) {
    case 'word':
      return <p className="lesson-word">{done && scene.done ? scene.done : scene.text}</p>;
    case 'sentence':
      return (
        <p className="lesson-card">
          {scene.before}<span className={done ? 'gap filled' : 'gap'}>{done ? scene.fill : '\u00a0'}</span>
          {done ? scene.after.split(scene.clue).map((part, i) => <React.Fragment key={i}>{i > 0 && <mark>{scene.clue}</mark>}{part}</React.Fragment>) : scene.after}
        </p>
      );
    case 'plates':
      return (
        <div className="plates">
          {[scene.left, scene.right].map((plate, i) => scene.tap ? (
            <button key={i} className={cls('plate', i)} disabled={done} onClick={() => onTap(i)} aria-label={`${i ? 'II' : 'I'}: ${typeof plate === 'number' ? `${plate} apelsiner` : 'låda'}`} data-testid={`lesson-opt-${i}`}>
              <b>{i ? 'II' : 'I'}</b><PlateView plate={plate} />
            </button>
          ) : (
            <div key={i} className="plate"><b>{i ? 'II' : 'I'}</b><PlateView plate={plate} /></div>
          ))}
        </div>
      );
    case 'clues':
      return (
        <div className="lesson-clues">
          <p className="lesson-card"><b>{scene.question}</b></p>
          {scene.clues.map((c, i) => <p key={i} className={scene.on[i] ? 'clue on' : 'clue'}>({i + 1}) {c}</p>)}
        </div>
      );
    case 'text':
      return (
        <div className="lesson-text" lang={scene.lang}>
          <p className="lesson-card"><b>{scene.question}</b></p>
          {scene.sentences && <div className="lesson-card sentences">
            {scene.sentences.map((t, i) => <button key={i} className={cls('sentence', i)} disabled={done} onClick={() => onTap(i)} data-testid={`lesson-opt-${i}`}>{t}</button>)}
          </div>}
        </div>
      );
    case 'bars': {
      const top = Math.max(...scene.bars.map(([, v]) => v));
      return (
        <div className="lesson-card">
          <b>{scene.title}</b>
          <p className="muted small-text">{scene.unit}</p>
          <div className="lesson-bars">
            {scene.bars.map(([name, v], i) => {
              const inner = <>{(done && scene.tap ? mark(i) === 'right' : scene.show?.includes(i)) && <b>{v}</b>}<i style={{ height: `${Math.round((v / top) * 110)}px` }} />{name}</>;
              return scene.tap
                ? <button key={name} className={cls('bar', i)} disabled={done} onClick={() => onTap(i)} aria-label={name} data-testid={`lesson-opt-${i}`}>{inner}</button>
                : <span key={name} className="bar">{inner}</span>;
            })}
          </div>
        </div>
      );
    }
  }
}

/** En kort lektion. Fel svar ger en ledtråd och ett nytt försök; det går alltid att hoppa till frågan. */
export function Lesson({ kind, onDone, lastLabel = LESSON_TEXT.last }: { kind: Delprov; onDone: () => void; /** Knappen efter sista steget. */ lastLabel?: string }) {
  const { steps } = LESSONS[kind];
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const step = steps[index];
  const last = index === steps.length - 1;
  const top = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [index]);
  useEffect(() => {
    if (done) return revealAboveSheet();
  }, [done]);

  const next = () => {
    if (last) return onDone();
    setIndex(index + 1);
    setWrong(null);
    setDone(false);
  };
  const choose = (i: number) => {
    if (done) return;
    if (i !== step.answer) {
      vibrate([30, 40, 30]);
      setWrong(i);
    } else if (step.why) {
      vibrate(15);
      setWrong(null);
      setDone(true);
    } else next();
  };
  const mark = (i: number): Mark => (done && i === step.answer ? 'right' : i === wrong ? 'wrong' : undefined);
  const inPicture = !step.options;

  return (
    <div className={done ? 'lesson with-sheet' : 'lesson'} data-testid={`lesson-${kind}`}>
      <div className="progress" ref={top} tabIndex={-1}>
        <span>{DELPROV_INFO[kind].title}{steps.length > 1 ? ` · steg ${index + 1} av ${steps.length}` : ''}</span>
      </div>
      <Guide key={`${index}-${done ? 'd' : wrong ?? ''}`} mood={done ? 'glad' : wrong !== null ? 'fundersam' : 'pekar'} hop>{done ? LESSON_TEXT.right : wrong !== null ? hintFor(step, wrong) : step.say}</Guide>
      <div key={index} className={inPicture && !done ? 'look' : undefined}>
        <SceneView scene={step.scene} done={done} mark={mark} onTap={choose} />
      </div>
      {step.options && (
        <div className="options">
          {step.options.map((text, i) => {
            const m = mark(i);
            return (
              <button key={`${index}-${i}`} className={`option ${m === 'right' ? 'yours-right' : m === 'wrong' ? 'yours-wrong' : done ? 'other' : 'idle'}`} disabled={done} onClick={() => choose(i)} data-testid={`lesson-opt-${i}`}>
                <span className="option-text">{text}</span>
                {m && <span className="option-mark"><Icon name={m === 'right' ? 'check' : 'cross'} size={16} />{m === 'right' ? 'Rätt' : LESSON_TEXT.again}</span>}
              </button>
            );
          })}
        </div>
      )}
      {done && (
        <section className="sheet good" data-testid="lesson-why" aria-live="polite">
          <b className="verdict"><Icon name="check" size={22} className="draw" />Rätt!</b>
          <p>{step.why}</p>
          <button className="primary" onClick={next} data-testid="lesson-next" autoFocus>{last ? lastLabel : LESSON_TEXT.next}</button>
        </section>
      )}
    </div>
  );
}
