// Frivilligt konto: Klyftans fråga efter ett pass, inloggningen (Google eller kod i mejlet) och kontosidan.
// Texter och regler: src/game/account.ts. Servern: server/account.mjs.
import React, { useEffect, useRef, useState } from 'react';
import { ACCOUNT, accountError, cleanCode, isInAppBrowser, validEmail } from '../src/game/account';
import { mascot } from '../src/game/art';
import { api, type ApiError, type Sync, type SyncStatus, type User } from './sync';
import { track } from './track';
import { Guide, Pic } from './ui';

type Methods = { google: string | null; mail: boolean };
interface GoogleId {
  initialize: (o: object) => void;
  renderButton: (el: HTMLElement, o: object) => void;
  prompt: () => void;
  cancel: () => void;
}
declare global {
  interface Window { google?: { accounts: { id: GoogleId } } }
}

/** Kontosidor finns bara på webbplatsen, inte när spelet öppnas som en fil. */
export const accountsPossible = () => /^https?:$/.test(window.location.protocol);

let methods: Promise<{ user: User | null; methods: Methods }> | null = null;
const loadMethods = () => (methods ??= api<{ user: User | null; methods: Methods }>('GET', 'me').catch((e) => { methods = null; throw e; }));

/** Googles skript hämtas först när inloggningen visas, aldrig bara för att någon besöker sidan. */
let script: Promise<GoogleId> | null = null;
function loadGoogle(): Promise<GoogleId> {
  script ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client?hl=sv';
    s.async = true;
    s.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('google')));
    s.onerror = () => { script = null; reject(new Error('google')); };
    document.head.appendChild(s);
  });
  return script;
}

/** Google överst, mejlkoden under. onNone: inget sätt att logga in finns just nu. */
export function Login({ sync, onDone, onNone, oneTap = false }: { sync: Sync; onDone: () => void; onNone?: () => void; oneTap?: boolean }) {
  const [ways, setWays] = useState<Methods | null>(null);
  const [step, setStep] = useState<'choose' | 'mail' | 'code'>('choose');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleBox = useRef<HTMLDivElement>(null);
  // Kan också hända efter en stund: en annonsblockerare kan stoppa Googles knapp när mejlkoden inte är påslagen.
  const none = !!ways && !ways.google && !ways.mail;
  useEffect(() => { if (none) onNone?.(); }, [none]);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  const done = async (user: User, way: string) => {
    track('konto_klart', { satt: way });
    methods = null;
    await sync.loggedIn(user);
    if (alive.current) onDone();
  };
  /** Kör ett anrop och visar felet om det går snett. */
  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      const c = (e as ApiError).code;
      if (!alive.current) return;
      setError(accountError(c));
      if (c === 'use_code' && ways?.mail) setStep('mail');
      if (c === 'code' || c === 'code_expired') setCode('');
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  useEffect(() => {
    loadMethods().then((r) => {
      if (!alive.current) return;
      if (r.user) void done(r.user, 'redan');
      else setWays({ ...r.methods, google: isInAppBrowser(navigator.userAgent) ? null : r.methods.google });
    }, () => { if (alive.current) { if (onNone) onNone(); else setError(accountError('offline')); } });
  }, []);

  useEffect(() => {
    if (!ways?.google || step !== 'choose') return;
    let gone = false;
    let id: GoogleId | undefined;
    loadGoogle().then((g) => {
      if (gone || !googleBox.current) return;
      id = g;
      g.initialize({
        client_id: ways.google,
        callback: (r: { credential: string }) => void attempt(async () => done((await api<{ user: User }>('POST', 'google', { credential: r.credential })).user, 'google')),
        auto_select: false,
        cancel_on_tap_outside: true,
        itp_support: true,
        use_fedcm_for_prompt: true,
        use_fedcm_for_button: true,
      });
      g.renderButton(googleBox.current, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'center', locale: 'sv', width: Math.min(400, googleBox.current.clientWidth) });
      if (oneTap) g.prompt();
    }).catch(() => { if (!gone) setWays((w) => w && { ...w, google: null }); });
    return () => {
      gone = true;
      id?.cancel();
    };
  }, [ways?.google, step, oneTap]);

  const send = () => attempt(async () => {
    if (!validEmail(email)) throw Object.assign(new Error(), { code: 'email' });
    await api('POST', 'code', { email });
    setCode('');
    setStep('code');
  });
  const verify = (value: string) => attempt(async () => done((await api<{ user: User }>('POST', 'code/verify', { code: value })).user, 'mejl'));

  const problem = error && <p className="login-error" role="alert">{error}</p>;
  if (!ways) return problem || <div className="login" aria-busy="true"><div className="login-wait" /></div>;
  if (none) return <p className="login-error" role="alert" data-testid="login-none">{accountError('no_way')}</p>;
  const mailOnly = !ways.google;
  return (
    <div className="login" data-testid="login">
      {step === 'choose' && ways.google && <div className="google-box" ref={googleBox} data-testid="login-google" />}
      {step === 'choose' && !mailOnly && ways.mail && <button className="share" onClick={() => setStep('mail')} data-testid="login-mail">{ACCOUNT.mail}</button>}
      {(step === 'mail' || (step === 'choose' && mailOnly)) && (
        <form onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <label htmlFor="login-email">{ACCOUNT.emailLabel}</label>
          <input id="login-email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} autoFocus={step === 'mail'} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} data-testid="login-email" />
          <p className="login-note">{ACCOUNT.noPassword}</p>
          <button className="primary" type="submit" disabled={busy} data-testid="login-send">{busy ? ACCOUNT.sending : ACCOUNT.sendCode}</button>
        </form>
      )}
      {step === 'code' && (
        <form onSubmit={(e) => { e.preventDefault(); if (code.length === 6) void verify(code); }}>
          <p className="login-note" role="status">{ACCOUNT.codeSent(email.trim())}</p>
          <label htmlFor="login-code">{ACCOUNT.codeLabel}</label>
          <input
            id="login-code"
            className="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            readOnly={busy}
            onChange={(e) => {
              const next = cleanCode(e.target.value);
              setCode(next);
              // Ingen knapp att trycka på: rätt antal siffror räcker.
              if (next.length === 6 && next !== code) void verify(next);
            }}
            aria-invalid={!!error}
            data-testid="login-code"
          />
          {problem}
          <p className="login-note">{ACCOUNT.codeHelp}</p>
          <div className="login-row">
            <button className="ghost" type="button" disabled={busy} onClick={() => void send()} data-testid="login-again">{ACCOUNT.newCode}</button>
            <button className="ghost" type="button" disabled={busy} onClick={() => { setError(null); setStep('mail'); }}>{ACCOUNT.otherEmail}</button>
          </div>
        </form>
      )}
      {step !== 'code' && problem}
      {step !== 'code' && <p className="login-terms">{ACCOUNT.terms} <a href="integritet.html" target="_blank" rel="noopener">{ACCOUNT.privacy}</a>.</p>}
    </div>
  );
}

/** Klyftan frågar efter ett klart pass. "Senare" finns alltid. */
export function SaveAsk({ sync, days, again, onLater }: { sync: Sync; days: number; again: boolean; onLater: () => void }) {
  const [state, setState] = useState<'ask' | 'done' | 'none'>('ask');
  useEffect(() => { track('spara_visad'); }, []);
  if (state === 'none') return null;
  if (state === 'done') return <p className="save-done" role="status" data-testid="save-done">{ACCOUNT.done}</p>;
  return (
    <section className="save-card" data-testid="save-ask">
      <div className="save-head">
        <Pic picture={{ ...mascot('pekar'), label: '' }} width={84} />
        <div>
          <h2>{ACCOUNT.askTitle}</h2>
          <p>{again ? ACCOUNT.askAgain(days) : ACCOUNT.ask}</p>
        </div>
      </div>
      <Login sync={sync} oneTap onDone={() => setState('done')} onNone={() => setState('none')} />
      <button className="ghost wide" onClick={onLater} data-testid="save-later">{ACCOUNT.later}</button>
    </section>
  );
}

const STATUS: Record<SyncStatus, string> = { saved: ACCOUNT.saved, saving: ACCOUNT.saving, offline: ACCOUNT.offline };

/** "Logga in" och "Mitt konto" i menyn. */
export function AccountScreen({ sync, user, status, onHome }: { sync: Sync; user: User | null; status: SyncStatus; onHome: () => void }) {
  const [ask, setAsk] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Den som kom hit för att logga in vill spela, inte titta på sitt konto.
  const cameToLogIn = useRef(!user);
  useEffect(() => { if (user && cameToLogIn.current) onHome(); }, [user]);
  const act = async (work: () => Promise<unknown>, failed: (e: ApiError) => string) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (e) {
      setMessage(failed(e as ApiError));
    } finally {
      setBusy(false);
    }
  };
  if (!user) {
    return (
      <main className="screen account" data-testid="account">
        <h1 className="headline">{ACCOUNT.login}</h1>
        {message ? <p className="center" role="status">{message}</p> : <Guide>{ACCOUNT.welcome}</Guide>}
        <Login sync={sync} onDone={() => {}} />
        <button className="ghost wide" onClick={onHome}>{ACCOUNT.back}</button>
      </main>
    );
  }
  return (
    <main className="screen account" data-testid="account">
      <h1 className="headline">{ACCOUNT.mine}</h1>
      <div className="infobox">
        <b data-testid="account-email">{user.email}</b>
        <span role="status" data-testid="account-status">{STATUS[status]}</span>
      </div>
      {message && <p className="login-error" role="alert">{message}</p>}
      <button className="primary" onClick={onHome}>{ACCOUNT.back}</button>
      <section className="account-more">
        <button className="share" disabled={busy} onClick={() => void act(() => sync.logout(), (e) => (e.code === 'offline' ? ACCOUNT.logoutWait : accountError(e.code)))} data-testid="logout">{ACCOUNT.logout}</button>
        <p className="login-note">{ACCOUNT.logoutText}</p>
        <a className="share" href="/api/export" download>{ACCOUNT.export}</a>
        {!ask && <button className="ghost wide" onClick={() => setAsk(true)} data-testid="remove">{ACCOUNT.remove}</button>}
        {ask && (
          <div className="infobox" data-testid="remove-ask">
            <p>{ACCOUNT.removeAsk}</p>
            <div className="login-row">
              <button className="share" disabled={busy} onClick={() => void act(async () => { await sync.remove(); setAsk(false); setMessage(ACCOUNT.removed); }, (e) => accountError(e.code))} data-testid="remove-yes">{ACCOUNT.removeYes}</button>
              <button className="ghost" onClick={() => setAsk(false)}>{ACCOUNT.cancel}</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
