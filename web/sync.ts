// Håller framstegen i kontot och på enheten lika. Spelet fungerar alltid utan nät: allt sparas på enheten först (main.tsx) och skickas sedan hit.
// Servern: server/account.mjs. Sammanslagningen: src/core/merge.ts.
import { initialState, mergePlayers, parseState, syncBase, type PlayerState, type SyncBase } from '../src/core';
import { ACCOUNT_KEY } from './measure.mjs';

export interface User { email: string; google: boolean }
interface Meta extends User {
  /** Numret på den sparning i kontot som enheten känner till. */
  version: number;
  /** Hur kontot såg ut då (src/core/merge.ts). */
  base: SyncBase | null;
  /** Finns det något på enheten som inte är sparat i kontot? */
  dirty: boolean;
}
export type SyncStatus = 'saved' | 'saving' | 'offline';

/** Fel från servern med dess felkod, eller 'offline' om den inte gick att nå. */
export class ApiError extends Error {
  constructor(public code: string, public status = 0) { super(code); }
}

export async function api<T = unknown>(method: string, path: string, body?: string | object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method, body: typeof body === 'object' ? JSON.stringify(body) : body, credentials: 'same-origin' });
  } catch {
    throw new ApiError('offline');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok && res.status !== 409) throw new ApiError(data?.error ?? 'server', res.status);
  if (res.status === 409 && data?.error) throw new ApiError(data.error, 409);
  return data as T;
}

/** Kontot på en enhet som har blivit utloggad utan att be om det. Behövs för att inget ska räknas dubbelt när man loggar in igen. */
const EXPIRED_KEY = 'klyftig.konto-utloggad.v1';

function readMeta(key = ACCOUNT_KEY): Meta | null {
  try {
    const m = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    return m && typeof m.email === 'string' && typeof m.version === 'number' ? m : null;
  } catch {
    return null;
  }
}
function writeMeta(m: Meta | null) {
  try {
    if (m) window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(m));
    else window.localStorage.removeItem(ACCOUNT_KEY);
  } catch {
    /* lagring är inte tillgänglig */
  }
  window.klyftig?.head();
}
export const savedUser = (): User | null => {
  const m = readMeta();
  return m && { email: m.email, google: m.google };
};

const WAIT_MS = 4000;

export function createSync({ get, set, onStatus, onUser }: {
  get: () => PlayerState;
  /** Byter spelarens tillstånd utan att det räknas som en ny ändring. */
  set: (p: PlayerState) => void;
  onStatus: (s: SyncStatus) => void;
  onUser: (u: User | null) => void;
}) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | null = null;

  /** Tar emot kontots version. Har enheten inget eget att spara gäller kontots rakt av, annars slås de ihop. */
  function take(remote: { version: number; data: unknown }) {
    const m = readMeta();
    if (!m) return;
    if (remote.data === null) return writeMeta({ ...m, version: remote.version, base: null, dirty: true });
    const theirs = parseState(JSON.stringify(remote.data));
    const mine = m.dirty || !m.base;
    set(mine ? mergePlayers(get(), theirs, m.base) : theirs);
    writeMeta({ ...m, version: remote.version, base: syncBase(theirs), dirty: mine });
  }

  async function pull() {
    const remote = await api<{ version: number; data: unknown }>('GET', 'save');
    if (readMeta() && remote.version !== readMeta()!.version) take(remote);
  }

  async function push() {
    // En annan enhet kan hinna före. Då kommer den versionen tillbaka, och vi slår ihop och försöker igen.
    for (let i = 0; i < 4; i++) {
      const m = readMeta();
      if (!m?.dirty) return;
      const sent = get();
      const r = await api<{ version: number; data?: unknown }>('PUT', `save?version=${m.version}`, JSON.stringify(sent));
      if (r.data !== undefined) take(r as { version: number; data: unknown });
      else writeMeta({ ...readMeta()!, version: r.version, base: syncBase(sent), dirty: get() !== sent });
    }
  }

  function run(work: () => Promise<void>): Promise<void> {
    const next = (running ?? Promise.resolve()).then(async () => {
      if (!readMeta()) return;
      onStatus('saving');
      try {
        await work();
        onStatus('saved');
      } catch (e) {
        // Inloggningen har gått ut, eller så är kontot borttaget från en annan enhet. Framstegen finns kvar här.
        if ((e as ApiError).status === 401) {
          try { window.localStorage.setItem(EXPIRED_KEY, JSON.stringify(readMeta())); } catch { /* lagring är inte tillgänglig */ }
          writeMeta(null);
          onUser(null);
        } else onStatus('offline');
        throw e;
      }
    });
    running = next.catch(() => {});
    return next;
  }
  const quietly = (p: Promise<void>) => void p.catch(() => {});
  const save = () => {
    clearTimeout(timer);
    timer = undefined;
    return run(push);
  };

  return {
    /** När spelet öppnas eller fliken visas igen. */
    refresh: () => quietly(run(async () => { await pull(); await push(); })),
    /** Efter varje ändring. Väntar lite, så att ett helt pass inte blir femton sparningar. */
    changed() {
      const m = readMeta();
      if (!m) return;
      if (!m.dirty) writeMeta({ ...m, dirty: true });
      timer ??= setTimeout(() => quietly(save()), WAIT_MS);
    },
    /** Direkt, till exempel när fliken lämnas. */
    flush: () => { if (readMeta()?.dirty) quietly(save()); },
    async loggedIn(user: User) {
      const before = readMeta();
      // Någon annan var inloggad på enheten: deras framsteg ska inte hamna i det nya kontot.
      if (before && before.email !== user.email) set(initialState());
      const known = [before, readMeta(EXPIRED_KEY)].find((m) => m?.email === user.email);
      try { window.localStorage.removeItem(EXPIRED_KEY); } catch { /* lagring är inte tillgänglig */ }
      writeMeta({ version: -1, base: known?.base ?? null, dirty: true, ...user });
      // Vänta in framstegen, så att startsidan inte först visas tom.
      await run(async () => { await pull(); await push(); }).catch(() => {});
      if (readMeta()) onUser(user);
    },
    /** Loggar ut och tar bort framstegen från enheten. Kastar fel om de inte hann sparas först. */
    async logout() {
      if (readMeta()?.dirty) await save();
      await api('POST', 'logout');
      writeMeta(null);
      set(initialState());
      onUser(null);
    },
    /** Tar bort kontot på servern. Framstegen på enheten finns kvar. */
    async remove() {
      await api('DELETE', 'me');
      writeMeta(null);
      onUser(null);
    },
  };
}
export type Sync = ReturnType<typeof createSync>;
