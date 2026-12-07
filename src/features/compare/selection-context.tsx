import { createContext, useContext, useState, type ReactNode } from 'react';

/** "c" is the optional third car. */
export type Slot = 'a' | 'b' | 'c';
const SLOTS: Slot[] = ['a', 'b', 'c'];

type Ids = Record<Slot, string | null>;

type Selection = Ids & {
  /** Puts a car in a slot. The same car can't be in two slots: picking it again swaps them. */
  choose: (slot: Slot, carId: string) => void;
  clear: (slot: Slot) => void;
  /** Swaps the first two cars. */
  swap: () => void;
  /** Puts a car in the next free slot (a, then b, then c; replaces b when all are full). */
  add: (carId: string) => void;
  /** True when the car is already in one of the slots. */
  has: (carId: string) => boolean;
};

const SelectionContext = createContext<Selection | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<Ids>({ a: null, b: null, c: null });

  const choose = (slot: Slot, carId: string) =>
    setIds((cur) => {
      const next = { ...cur };
      const other = SLOTS.find((s) => s !== slot && cur[s] === carId);
      if (other) next[other] = cur[slot];
      next[slot] = carId;
      return next;
    });
  const clear = (slot: Slot) => setIds((cur) => ({ ...cur, [slot]: null }));
  const swap = () => setIds((cur) => ({ ...cur, a: cur.b, b: cur.a }));
  const add = (carId: string) =>
    setIds((cur) => {
      if (SLOTS.some((s) => cur[s] === carId)) return cur;
      const slot = SLOTS.find((s) => !cur[s]) ?? 'b';
      return { ...cur, [slot]: carId };
    });
  const has = (carId: string) => SLOTS.some((s) => ids[s] === carId);

  return <SelectionContext.Provider value={{ ...ids, choose, clear, swap, add, has }}>{children}</SelectionContext.Provider>;
}

export function useSelection(): Selection {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error('useSelection must be used inside <SelectionProvider>');
  return ctx;
}
