import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type CartItem = { id: string; name: string; price: number; qty: number };

type CartCtx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "qty">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: number;
  count: number;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "wmsa-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const hydrated = useRef(false);

  // Hydrate from localStorage once (client-only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore
    }
    hydrated.current = true;
  }, []);

  // Persist on every change (after hydration)
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const add: CartCtx["add"] = (i) =>
    setItems((cur) => {
      const e = cur.find((x) => x.id === i.id);
      if (e) return cur.map((x) => (x.id === i.id ? { ...x, qty: x.qty + 1 } : x));
      return [...cur, { ...i, qty: 1 }];
    });
  const remove = (id: string) => setItems((c) => c.filter((x) => x.id !== id));
  const setQty = (id: string, qty: number) =>
    setItems((c) => (qty <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, qty } : x))));
  const clear = () => setItems([]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return <Ctx.Provider value={{ items, add, remove, setQty, clear, total, count }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be within CartProvider");
  return c;
}

export const formatRp = (n: number) => "Rp " + n.toLocaleString("id-ID");
