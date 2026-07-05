import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";
import { useCart, formatRp } from "@/lib/cart";
import { useNavigate } from "@tanstack/react-router";

export function CartSheet() {
  const { items, count, total, setQty, remove } = useCart();
  const navigate = useNavigate();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          aria-label="Cart"
          className="relative rounded-md p-2 text-white/90 transition hover:bg-white/10 hover:text-white"
        >
          <ShoppingCart className="size-5" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-accent text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-serif text-2xl">Keranjang Anda</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Keranjang masih kosong.</p>
          ) : (
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{i.name}</p>
                    <p className="text-sm text-muted-foreground">{formatRp(i.price)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button size="icon" variant="outline" className="size-7" onClick={() => setQty(i.id, i.qty - 1)}>
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                    <Button size="icon" variant="outline" className="size-7" onClick={() => setQty(i.id, i.qty + 1)}>
                      <Plus className="size-3" />
                    </Button>
                  </div>
                  <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex justify-between font-serif text-lg">
              <span>Total</span>
              <span className="font-bold">{formatRp(total)}</span>
            </div>
            <SheetClose asChild>
              <Button
                onClick={() => navigate({ to: "/checkout" })}
                className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
              >
                Pesan via WhatsApp
              </Button>
            </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
