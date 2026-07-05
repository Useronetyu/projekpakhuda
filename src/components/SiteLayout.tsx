import { Link } from "@tanstack/react-router";
import { MapPin, MessageCircle, Menu as MenuIcon, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CartSheet } from "./CartSheet";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/menu", label: "Menu" },
  { to: "/lokasi", label: "Lokasi" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 bg-brand text-brand-foreground shadow-sm">
        <div className="container-x flex h-16 items-center justify-between md:h-20">
          <Link to="/" className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/70">Warung Makan</span>
            <span className="font-serif text-lg font-bold tracking-wide md:text-xl">SELERA ANDA</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-md px-4 py-2 text-sm font-medium text-white/90 transition hover:text-white"
                activeProps={{ className: "rounded-md px-4 py-2 text-sm font-semibold text-white border-b-2 border-white" }}
                activeOptions={{ exact: true }}
              >
                {n.label}
              </Link>
            ))}
            <div className="ml-2">
              <CartSheet />
            </div>
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <CartSheet />
            <button onClick={() => setOpen((o) => !o)} className="rounded-md p-2 text-white" aria-label="Toggle menu">
              {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-white/10 md:hidden">
            <nav className="container-x flex flex-col py-2">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-sm text-white/90"
                  activeProps={{ className: "rounded-md px-3 py-3 text-sm font-semibold text-white" }}
                  activeOptions={{ exact: true }}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-brand text-brand-foreground">
        <div className="container-x flex flex-col gap-4 py-6 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-red-500" />
            <p className="leading-snug text-white/90">
              Jl. Pahlawan No.117, Keposan, Kebumen, Kec. Kebumen,
              <br className="hidden sm:block" /> Kabupaten Kebumen, Jawa Tengah 543
            </p>
          </div>
          <a
            href="https://wa.me/6281280633540"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 text-white/90 transition hover:text-white"
          >
            <span className="grid size-8 place-items-center rounded-full bg-green-500">
              <MessageCircle className="size-4 text-white" />
            </span>
            <span className="font-medium">08128063354</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
