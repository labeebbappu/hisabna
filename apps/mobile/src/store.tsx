import { AppError, type AppState, deserialize, emptyState, serialize } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export const STATE_KEY = 'hisabna.state.v1';
/** Where unreadable saved text is kept, so a later save never destroys the guest's only copy. */
export const UNREADABLE_KEY = 'hisabna.state.v1.unreadable';

export type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export type Store = {
  state: AppState;
  ready: boolean;
  /** Apply a pure app-core action. An AppError thrown by `fn` reaches the caller and nothing is saved. */
  update(fn: (s: AppState) => AppState): void;
};

const StoreContext = createContext<Store | null>(null);

async function load(storage: Storage): Promise<AppState> {
  const text = await storage.getItem(STATE_KEY);
  if (text === null) return emptyState();
  try {
    return deserialize(text);
  } catch (e) {
    if (!(e instanceof AppError && e.code === 'BAD_STATE')) throw e;
    await storage.setItem(UNREADABLE_KEY, text);
    console.warn(`Saved state could not be read; kept it under ${UNREADABLE_KEY} and started empty.`);
    return emptyState();
  }
}

export function StoreProvider({ children, storage = AsyncStorage }: { children: ReactNode; storage?: Storage }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const current = useRef(state);
  const saving = useRef<Promise<void>>(Promise.resolve());
  // If loading failed for any reason other than unreadable text (which is kept aside first),
  // saving could overwrite data we never read, so this session stays in memory only.
  const saveBlocked = useRef(false);

  useEffect(() => {
    let live = true;
    load(storage)
      .catch((e: unknown) => {
        console.warn('Saved state could not be loaded; started empty and will not save this session.', e);
        saveBlocked.current = true;
        return emptyState();
      })
      .then((loaded) => {
        if (!live) return;
        current.current = loaded;
        setState(loaded);
        setReady(true);
      });
    return () => {
      live = false;
    };
  }, [storage]);

  const update = useCallback(
    (fn: (s: AppState) => AppState) => {
      const next = fn(current.current);
      current.current = next;
      setState(next);
      if (saveBlocked.current) return;
      const text = serialize(next);
      // Chain saves so an older state can never land after a newer one.
      saving.current = saving.current
        .then(() => storage.setItem(STATE_KEY, text))
        .catch((e: unknown) => {
          console.warn('Saving state failed.', e);
        });
    },
    [storage],
  );

  const value = useMemo(() => ({ state, ready, update }), [state, ready, update]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside <StoreProvider>.');
  return store;
}
