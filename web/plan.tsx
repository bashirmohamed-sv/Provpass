// Planen för den som ska skriva högskoleprovet, i webbversionen: tre val, planen, planen på startsidan och rundturen.
// Innehållet ligger i src/game/plan.ts.
import React, { useLayoutEffect, useRef, useState } from 'react';
import type { Delprov, Plan, PlayerState } from '../src/core';
import { examText } from '../src/game/exam';
import { dailyText, GOALS, MINUTES, PLAN, PLAN_QUESTIONS, planRows, planStart, TOUR, tourLeft, whenOptions, type PlanAction } from '../src/game/plan';
import { mascot } from '../src/game/art';
import { Lesson } from './lesson';
import { Guide, Icon, Meter, Pic, useNow } from './ui';

export function PlanSetup({ today, goal: preset, hasPlan, onDone, onSkip, onRemove }: {
  today: string;
  /** Målet är redan valt på provets sida: börja på fråga två. */
  goal?: Plan['goal'];
  hasPlan: boolean;
  onDone: (plan: Plan) => void;
  onSkip: () => void;
  onRemove: () => void;
}) {
  const [step, setStep] = useState(preset ? 1 : 0);
  const [goal, setGoal] = useState<Plan['goal'] | undefined>(preset);
  const [when, setWhen] = useState<Plan['when']>('unsure');
  const top = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [step]);
  const options: ReadonlyArray<{ value: string | number; label: string; text?: string }> = step === 0 ? GOALS : step === 1 ? whenOptions(today) : MINUTES;
  const pick = (value: string | number) => {
    if (step === 0) setGoal(value as Plan['goal']);
    if (step === 1) setWhen(value as Plan['when']);
    if (step < 2) setStep(step + 1);
    else onDone({ goal: goal!, when, minutes: value as Plan['minutes'] });
  };
  return (
    <main className="screen plan-setup" data-testid="plan-setup">
      <h1 className="page-title" ref={top} tabIndex={-1}>{PLAN.setupTitle}</h1>
      <div className="plan-steps" role="img" aria-label={`Val ${step + 1} av 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= step ? 'on' : undefined} />)}</div>
      <Guide key={step} mood={step === 0 ? 'glad' : 'pekar'} hop>{step === 0 ? PLAN.welcome : PLAN_QUESTIONS[step]}</Guide>
      {step === 0 && <h2 className="plan-question">{PLAN_QUESTIONS[0]}</h2>}
      <div className="goals" role="group" aria-label={PLAN_QUESTIONS[step]}>
        {options.map((o) => (
          <button key={o.value} className="option idle plan-option" onClick={() => pick(o.value)} data-testid={`plan-${o.value}`}>
            <b>{o.label}</b>{o.text && <small>{o.text}</small>}
          </button>
        ))}
      </div>
      {step > 0 ? <button className="ghost wide" onClick={() => setStep(step - 1)}>{PLAN.back}</button>
        : <button className="ghost wide" onClick={onSkip} data-testid="plan-skip">{hasPlan ? PLAN.back : PLAN.skip}</button>}
      {step === 0 && hasPlan && <button className="ghost wide" onClick={onRemove} data-testid="plan-remove">{PLAN.remove}</button>}
    </main>
  );
}

/** Den färdiga planen: en enda sak att börja med, och vad som händer sedan. */
export function PlanReady({ plan, today, onAction, onChange, onHome }: { plan: Plan; today: string; onAction: (a: PlanAction) => void; onChange: () => void; onHome: () => void }) {
  const start = planStart(plan);
  const exam = plan.when === 'next' ? examText('next', today) : null;
  return (
    <main className="screen plan-setup" data-testid="plan-ready">
      <h1 className="page-title">{PLAN.title}</h1>
      {exam && <p className="section-intro">{exam}</p>}
      <Guide mood="pekar" hop>{PLAN.ready}</Guide>
      <section className="daily look plan-start">
        <span className="plan-label">{PLAN.startHere}</span>
        <h2 className="daily-title">{start.title}</h2>
        <p className="daily-info">{start.text}</p>
        <button className="daily-play" onClick={() => onAction(start.action)} data-testid="plan-go">{start.button}</button>
      </section>
      <dl className="plan-list">
        <div><dt>{PLAN.daily}</dt><dd>{dailyText(plan.minutes)}</dd></div>
        {plan.goal !== 'kolla' && <div><dt>{PLAN.weekly}</dt><dd>{PLAN.weeklyText}</dd></div>}
      </dl>
      <button className="ghost wide" onClick={onHome}>Till startsidan</button>
      <button className="ghost wide" onClick={onChange}>{PLAN.change}</button>
    </main>
  );
}

/** Planen överst på startsidan: vad som är klart i dag och vad som är nästa steg. */
export function PlanCard({ player, plan, passLength, onAction, onChange }: { player: PlayerState; plan: Plan; passLength: number; onAction: (a: PlanAction) => void; onChange: () => void }) {
  const now = useNow(30000);
  const rows = planRows(player, plan, now, passLength);
  const next = rows.find((r) => !r.done);
  return (
    <section className="plan-card" data-testid="plan-card">
      <div className="plan-head"><h2>{PLAN.title}</h2><button className="link" onClick={onChange} data-testid="plan-change">{PLAN.change}</button></div>
      <ul>
        {rows.map((r) => (
          <li key={r.key} className={r.done ? 'done' : r === next ? 'next' : undefined} data-testid={`plan-row-${r.key}`}>
            <span className="plan-mark" role="img" aria-label={r.done ? 'Klart' : 'Inte klart'}>{r.done && <Icon name="check" size={16} />}</span>
            <span className="plan-text">
              <b>{r.key === 'start' ? `${PLAN.startHere}: ${r.title.toLowerCase()}` : r.title}</b>
              <small>{r.text}</small>
              {r.progress !== undefined && !r.done && <Meter value={r.progress} label={`${r.title}: ${r.text}`} />}
            </span>
            {/* Dagens pass har redan en egen stor knapp under planen. */}
            {!r.done && r.action !== 'daily' && <button className={r === next ? 'primary' : 'share'} onClick={() => onAction(r.action)} data-testid={`plan-do-${r.key}`}>{r.button}</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Frågan till den som inte har någon plan. En rad, så att den som spelar för skoj kan strunta i den. */
export function PlanAsk({ onPlan }: { onPlan: () => void }) {
  return <p className="plan-ask"><span>{PLAN.ask}</span><button className="link" onClick={onPlan} data-testid="make-plan">{PLAN.make}</button></p>;
}

/** Lär känna provet: lektionerna i rad. Varje sedd del sparas, så att man kan ta dem lite i taget. */
export function Tour({ player, onSeen, played, onDaily, onQuit }: { player: PlayerState; onSeen: (d: Delprov) => void; /** Dagens pass är redan gjort. */ played: boolean; onDaily: () => void; onQuit: () => void }) {
  const [parts] = useState(() => tourLeft(player));
  const [index, setIndex] = useState(0);
  const kind = parts[index];
  const offset = 8 - parts.length;
  if (!kind) {
    return (
      <main className="screen result" data-testid="tour-done">
        <Pic picture={{ ...mascot('oj'), label: '' }} width={170} className="tour-pic" />
        <h1 className="headline">{TOUR.done}</h1>
        <button className="primary" onClick={onDaily} data-testid="tour-daily">{played ? 'Fortsätt öva' : 'Starta dagens pass'}</button>
        <button className="ghost wide" onClick={onQuit}>Till startsidan</button>
      </main>
    );
  }
  const next = () => {
    onSeen(kind);
    setIndex(index + 1);
  };
  return (
    <main className="screen play" data-testid="tour">
      <div className="topbar">
        <button className="ghost" onClick={onQuit} data-testid="quit">Avsluta</button>
        <span className="topbar-title">{TOUR.part(offset + index + 1, 8)}</span>
        <button className="ghost" onClick={next} data-testid="tour-skip">{TOUR.skip}</button>
      </div>
      <div className="plan-steps" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i <= offset + index ? 'on' : undefined} />)}</div>
      <Lesson key={kind} kind={kind} onDone={next} lastLabel={index === parts.length - 1 ? TOUR.last : TOUR.next} />
    </main>
  );
}
