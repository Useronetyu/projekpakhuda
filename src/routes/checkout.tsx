import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCart, formatRp } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertCircle,
  Send,
  ArrowLeft,
  MapPin,
  ExternalLink,
  Minus,
  Plus,
  Trash2,
  Loader2,
  MessageCircle,
  ChevronDown,
  Copy,
  Check,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Warung Makan Selera Anda" },
      { name: "description", content: "Konfirmasi pesanan Anda di Warung Makan Selera Anda." },
      { property: "og:title", content: "Checkout — Warung Makan Selera Anda" },
    ],
  }),
  component: CheckoutPage,
});

const WA_NUMBER = "6285218570537";
const MAPS_LINK = "https://maps.app.goo.gl/KQkUMobBrq8WiuFe8";
const MAPS_EMBED =
  "https://www.google.com/maps?q=Warung+Makan+Selera+Anda+Kebumen&output=embed";
const STORAGE_KEY = "wmsa-checkout-form-v1";

const dineInSchema = z.object({
  nama: z.string().trim().min(1).max(100),
  jam: z.string().trim().min(1),
  orang: z.string().trim().min(1).max(10),
  catatan: z.string().trim().max(500).optional(),
});

const deliverySchema = z.object({
  nama: z.string().trim().min(1).max(100),
  hp: z.string().trim().min(8).max(20),
  jalan: z.string().trim().min(1).max(200),
  rtrw: z.string().trim().min(1).max(20),
  desa: z.string().trim().min(1).max(100),
  patokan: z.string().trim().min(1).max(200),
});

type Errors = Record<string, string>;
type Method = "dinein" | "delivery";
type DineIn = { nama: string; jam: string; orang: string; catatan: string };
type Delivery = {
  nama: string;
  hp: string;
  jalan: string;
  rtrw: string;
  desa: string;
  patokan: string;
};

const emptyDinein: DineIn = { nama: "", jam: "", orang: "", catatan: "" };
const emptyDelivery: Delivery = {
  nama: "",
  hp: "",
  jalan: "",
  rtrw: "",
  desa: "",
  patokan: "",
};

// Order of required fields — drives auto-focus on first invalid
const DINEIN_ORDER: (keyof DineIn)[] = ["nama", "jam", "orang"];
const DELIVERY_ORDER: (keyof Delivery)[] = ["nama", "hp", "jalan", "rtrw", "desa", "patokan"];

function loadPersisted(): {
  method: Method;
  dinein: DineIn;
  delivery: Delivery;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      method: p.method === "delivery" ? "delivery" : "dinein",
      dinein: { ...emptyDinein, ...(p.dinein ?? {}) },
      delivery: { ...emptyDelivery, ...(p.delivery ?? {}) },
    };
  } catch {
    return null;
  }
}

function buildMessage(
  method: Method,
  dinein: DineIn,
  delivery: Delivery,
  items: { name: string; price: number; qty: number }[],
  total: number,
) {
  let details = "";
  if (method === "dinein") {
    details =
      `Nama Pemesan: ${dinein.nama || "-"}\n` +
      `Jam Kedatangan: ${dinein.jam || "-"}\n` +
      `Jumlah Orang: ${dinein.orang || "-"}` +
      (dinein.catatan ? `\nCatatan: ${dinein.catatan}` : "");
  } else {
    details =
      `Nama Penerima: ${delivery.nama || "-"}\n` +
      `No WA: ${delivery.hp || "-"}\n` +
      `Alamat Lengkap: ${delivery.jalan || "-"}, RT/RW ${delivery.rtrw || "-"}, Desa ${
        delivery.desa || "-"
      } (Patokan: ${delivery.patokan || "-"})`;
  }
  const itemLines = items.length
    ? items.map((i) => `• ${i.name} x${i.qty} — ${formatRp(i.price * i.qty)}`).join("\n")
    : "(belum ada item)";
  return (
    `Halo Warung Makan Selera Anda, saya ingin memesan:\n\n` +
    `${itemLines}\n\n` +
    `Total Harga: ${formatRp(total)}\n\n` +
    `Metode: ${method === "dinein" ? "Makan di Tempat" : "Di Antar"}\n` +
    `${details}\n\n` +
    `Saya telah menyetujui syarat pembayaran DP 50% untuk memproses pesanan ini. Mohon info instruksi pembayarannya.`
  );
}

function CheckoutPage() {
  const { items, total, clear, setQty, remove } = useCart();
  const navigate = useNavigate();

  const [method, setMethod] = useState<Method>("dinein");
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [dinein, setDinein] = useState<DineIn>(emptyDinein);
  const [delivery, setDelivery] = useState<Delivery>(emptyDelivery);
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Refs for each required field, keyed by field name — used for auto-focus
  const fieldRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const setFieldRef = (name: string) => (el: HTMLInputElement | HTMLTextAreaElement | null) => {
    fieldRefs.current[name] = el;
  };

  // Hydrate form from localStorage once
  useEffect(() => {
    const p = loadPersisted();
    if (p) {
      setMethod(p.method);
      setDinein(p.dinein);
      setDelivery(p.delivery);
    }
    setHydrated(true);
  }, []);

  // Persist form in real-time
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ method, dinein, delivery }),
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, method, dinein, delivery]);

  const isEmpty = items.length === 0;

  const requiredFilled =
    method === "dinein"
      ? dinein.nama.trim() && dinein.jam.trim() && dinein.orang.trim()
      : delivery.nama.trim() &&
        delivery.hp.trim() &&
        delivery.jalan.trim() &&
        delivery.rtrw.trim() &&
        delivery.desa.trim() &&
        delivery.patokan.trim();

  const canSubmit = Boolean(requiredFilled) && agreed && !isEmpty && !submitting;

  const previewMessage = useMemo(
    () => buildMessage(method, dinein, delivery, items, total),
    [method, dinein, delivery, items, total],
  );

  const focusFirstInvalid = (errs: Errors) => {
    const order = method === "dinein" ? DINEIN_ORDER : DELIVERY_ORDER;
    const firstKey = order.find((k) => errs[k as string]);
    if (firstKey) {
      const el = fieldRefs.current[firstKey as string];
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      toast.success("Pesan disalin!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin pesan.");
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    if (isEmpty) {
      toast.error("Keranjang Anda kosong.");
      return;
    }

    const parsed =
      method === "dinein"
        ? dineInSchema.safeParse(dinein)
        : deliverySchema.safeParse(delivery);

    if (!parsed.success) {
      const errs: Errors = {};
      parsed.error.issues.forEach((i) => {
        errs[i.path[0] as string] = "Field ini wajib diisi";
      });
      setErrors(errs);
      toast.error("Mohon lengkapi semua field yang wajib diisi");
      setTimeout(() => focusFirstInvalid(errs), 0);
      return;
    }

    setSubmitting(true);
    try {
      const customerName = method === "dinein" ? dinein.nama : delivery.nama;
      const customerDetails =
        method === "dinein"
          ? {
              nama: dinein.nama,
              jam_kedatangan: dinein.jam,
              jumlah_orang: dinein.orang,
              catatan: dinein.catatan || null,
            }
          : {
              nama: delivery.nama,
              no_wa: delivery.hp,
              jalan: delivery.jalan,
              rt_rw: delivery.rtrw,
              desa: delivery.desa,
              patokan: delivery.patokan,
            };

      const { error } = await supabase.from("orders").insert({
        customer_name: customerName,
        order_method: method,
        items_json: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          qty: i.qty,
          subtotal: i.price * i.qty,
        })),
        total_price: total,
        customer_details: customerDetails,
        status: "pending",
      });

      if (error) throw error;

      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(previewMessage)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      toast.success("Pesanan tersimpan. Membuka WhatsApp...");

      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      clear();
      navigate({ to: "/" });
    } catch (err) {
      console.error("Order insert failed:", err);
      toast.error("Gagal menyimpan pesanan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="min-h-screen bg-[#FBF6EE] py-10 md:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Link
          to="/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Kembali ke Menu
        </Link>

        <div className="mb-10">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Checkout Pesanan
          </h1>
          <p className="mt-2 text-muted-foreground">
            Lengkapi detail pesanan Anda di bawah ini. Kami tunggu di warung! ☕
          </p>
        </div>

        {isEmpty && (
          <Alert
            role="alert"
            className="mb-6 border-[#6E473B]/30 bg-[#F3E7D3] text-foreground shadow-sm"
          >
            <ShoppingBag className="size-4" />
            <AlertTitle className="font-semibold">Keranjang kosong</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-2">
              Keranjang Anda kosong. Silakan kembali ke menu untuk menambahkan pesanan.
              <Link
                to="/menu"
                className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#6E473B] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#5a3a30]"
              >
                Ke Menu <ArrowLeft className="size-3 rotate-180" />
              </Link>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* LEFT: form */}
          <form onSubmit={submit} noValidate className="space-y-6 lg:order-1 order-2">
            <div className="rounded-3xl border border-[#E8D9C1] bg-white/80 p-6 shadow-[0_10px_40px_-15px_rgba(41,28,14,0.15)] backdrop-blur md:p-8">
              <h2 className="mb-5 font-serif text-xl font-semibold text-foreground">
                Metode Pesanan
              </h2>
              <Tabs value={method} onValueChange={(v) => setMethod(v as Method)}>
                <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl bg-[#F3E7D3] p-1">
                  <TabsTrigger value="dinein" className="rounded-lg py-2.5">
                    Makan di Tempat
                  </TabsTrigger>
                  <TabsTrigger value="delivery" className="rounded-lg py-2.5">
                    Di Antar
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="dinein" className="mt-6 space-y-4">
                  <Field
                    label="Nama Pemesan"
                    name="nama"
                    placeholder="Nama lengkap"
                    value={dinein.nama}
                    onChange={(v) => setDinein({ ...dinein, nama: v })}
                    error={errors.nama}
                    required
                    inputRef={setFieldRef("nama")}
                  />
                  <Field
                    label="Jam Kedatangan"
                    name="jam"
                    type="time"
                    value={dinein.jam}
                    onChange={(v) => setDinein({ ...dinein, jam: v })}
                    error={errors.jam}
                    required
                    inputRef={setFieldRef("jam")}
                  />
                  <Field
                    label="Jumlah Orang"
                    name="orang"
                    type="number"
                    min="1"
                    placeholder="Contoh: 4"
                    value={dinein.orang}
                    onChange={(v) => setDinein({ ...dinein, orang: v })}
                    error={errors.orang}
                    required
                    inputRef={setFieldRef("orang")}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="catatan">Catatan Khusus (Opsional)</Label>
                    <Textarea
                      id="catatan"
                      rows={3}
                      placeholder="Contoh: meja dekat jendela"
                      className="rounded-xl border-[#E8D9C1] bg-white/70"
                      value={dinein.catatan}
                      onChange={(e) => setDinein({ ...dinein, catatan: e.target.value })}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="delivery" className="mt-6 space-y-4">
                  <Field
                    label="Nama Penerima"
                    name="nama"
                    placeholder="Nama lengkap"
                    value={delivery.nama}
                    onChange={(v) => setDelivery({ ...delivery, nama: v })}
                    error={errors.nama}
                    required
                    inputRef={setFieldRef("nama")}
                  />
                  <Field
                    label="Nomor WhatsApp"
                    name="hp"
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={delivery.hp}
                    onChange={(v) => setDelivery({ ...delivery, hp: v })}
                    error={errors.hp}
                    required
                    inputRef={setFieldRef("hp")}
                  />
                  <Field
                    label="Alamat (Jalan & No. Rumah)"
                    name="jalan"
                    placeholder="Nama jalan & nomor rumah"
                    value={delivery.jalan}
                    onChange={(v) => setDelivery({ ...delivery, jalan: v })}
                    error={errors.jalan}
                    required
                    inputRef={setFieldRef("jalan")}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="RT/RW"
                      name="rtrw"
                      placeholder="03/05"
                      value={delivery.rtrw}
                      onChange={(v) => setDelivery({ ...delivery, rtrw: v })}
                      error={errors.rtrw}
                      required
                      inputRef={setFieldRef("rtrw")}
                    />
                    <Field
                      label="Desa / Kelurahan"
                      name="desa"
                      placeholder="Desa"
                      value={delivery.desa}
                      onChange={(v) => setDelivery({ ...delivery, desa: v })}
                      error={errors.desa}
                      required
                      inputRef={setFieldRef("desa")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="patokan">
                      Patokan Rumah <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="patokan"
                      ref={setFieldRef("patokan")}
                      rows={2}
                      placeholder="Contoh: sebelah masjid Al-Ikhlas"
                      className={`rounded-xl border-[#E8D9C1] bg-white/70 ${errors.patokan ? "border-destructive" : ""}`}
                      value={delivery.patokan}
                      onChange={(e) => setDelivery({ ...delivery, patokan: e.target.value })}
                      aria-invalid={!!errors.patokan}
                      aria-describedby={errors.patokan ? "patokan-error" : undefined}
                    />
                    {errors.patokan && (
                      <p id="patokan-error" className="text-xs text-destructive">
                        {errors.patokan}
                      </p>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {errorCount > 0 && (
              <Alert
                role="alert"
                aria-live="polite"
                className="border-destructive/40 bg-destructive/5 text-foreground"
              >
                <AlertCircle className="size-4 text-destructive" />
                <AlertTitle className="font-semibold text-destructive">
                  {errorCount} field belum lengkap
                </AlertTitle>
                <AlertDescription>
                  Silakan lengkapi semua field yang ditandai merah untuk melanjutkan.
                </AlertDescription>
              </Alert>
            )}

            <Alert className="rounded-2xl border-[#6E473B]/30 bg-[#F3E7D3] text-foreground shadow-sm">
              <AlertCircle className="size-4 text-[#6E473B]" />
              <AlertTitle className="font-semibold">Ketentuan Pembayaran</AlertTitle>
              <AlertDescription>
                Pesanan baru akan diproses setelah melakukan pembayaran{" "}
                <strong>DP sebesar 50%</strong>.
              </AlertDescription>
            </Alert>

            {/* WhatsApp Message Preview */}
            <Collapsible defaultOpen>
              <section
                aria-label="Pratinjau pesan WhatsApp"
                className="overflow-hidden rounded-3xl border border-[#E8D9C1] bg-white/80 shadow-[0_10px_40px_-15px_rgba(41,28,14,0.15)] backdrop-blur"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E8D9C1] px-5 py-3">
                  <CollapsibleTrigger className="group flex flex-1 items-center gap-2 text-left">
                    <MessageCircle className="size-4 text-[#6E473B]" aria-hidden="true" />
                    <h3 className="font-serif text-base font-semibold">
                      Pratinjau Pesan WhatsApp
                    </h3>
                    <ChevronDown className="ml-auto size-4 text-muted-foreground transition group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={copyMessage}
                    className="ml-2 h-8 rounded-full border-[#6E473B]/40 bg-white text-xs text-[#6E473B] hover:bg-[#F3E7D3]"
                    aria-label="Salin pesan WhatsApp ke clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" /> Salin
                      </>
                    )}
                  </Button>
                </div>
                <CollapsibleContent>
                  <div className="bg-[#FDF8F1] p-4">
                    <pre
                      aria-label="Isi pesan WhatsApp"
                      className="max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl bg-white p-4 font-sans text-sm leading-relaxed text-foreground shadow-inner ring-1 ring-[#E8D9C1]"
                    >
                      {previewMessage}
                    </pre>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Pratinjau ini akan diperbarui otomatis sesuai isian Anda.
                    </p>
                  </div>
                </CollapsibleContent>
              </section>
            </Collapsible>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E8D9C1] bg-white/80 p-4 shadow-sm transition hover:border-[#6E473B]/50">
              <Checkbox
                checked={agreed}
                onCheckedChange={(v) => setAgreed(v === true)}
                className="mt-0.5"
                aria-label="Setuju dengan pembayaran DP 50 persen"
              />
              <span className="text-sm leading-relaxed text-foreground">
                Saya setuju dan memahami bahwa pesanan akan diproses setelah pembayaran{" "}
                <strong>DP 50%</strong>.
              </span>
            </label>

            <Button
              type="submit"
              disabled={!canSubmit}
              className="h-12 w-full rounded-2xl bg-[#6E473B] text-base font-semibold text-white shadow-lg shadow-[#6E473B]/20 transition hover:bg-[#5a3a30] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Menyimpan & membuka WhatsApp...
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Konfirmasi Pesanan via WhatsApp
                </>
              )}
            </Button>
          </form>

          {/* RIGHT: summary + map */}
          <aside className="space-y-6 lg:order-2 order-1 lg:sticky lg:top-24 self-start">
            <div className="rounded-3xl border border-[#E8D9C1] bg-white/80 p-6 shadow-[0_10px_40px_-15px_rgba(41,28,14,0.15)] backdrop-blur">
              <h2 className="mb-4 font-serif text-xl font-semibold">Ringkasan Pesanan</h2>

              {isEmpty ? (
                <p className="py-4 text-sm text-muted-foreground">
                  Belum ada item di keranjang.
                </p>
              ) : (
                <ul className="divide-y divide-[#E8D9C1]">
                  {items.map((i) => (
                    <li key={i.id} className="py-3">
                      <div className="flex items-start justify-between gap-3 text-sm">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-foreground">{i.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatRp(i.price)} / porsi
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold text-foreground">
                          {formatRp(i.price * i.qty)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div
                          className="flex items-center gap-1.5"
                          role="group"
                          aria-label={`Ubah jumlah ${i.name}`}
                        >
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="size-8 rounded-full border-[#E8D9C1]"
                            onClick={() => setQty(i.id, i.qty - 1)}
                            aria-label={`Kurangi jumlah ${i.name}`}
                          >
                            <Minus className="size-3" aria-hidden="true" />
                            <span className="sr-only">Kurangi</span>
                          </Button>
                          <span
                            className="w-7 text-center text-sm font-semibold tabular-nums"
                            aria-live="polite"
                            aria-label={`Jumlah ${i.qty}`}
                          >
                            {i.qty}
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="size-8 rounded-full border-[#E8D9C1]"
                            onClick={() => setQty(i.id, i.qty + 1)}
                            aria-label={`Tambah jumlah ${i.name}`}
                          >
                            <Plus className="size-3" aria-hidden="true" />
                            <span className="sr-only">Tambah</span>
                          </Button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(i.id)}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Hapus ${i.name} dari keranjang`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-[#E8D9C1] pt-4 font-serif text-lg">
                <span>Total</span>
                <span className="font-bold text-[#6E473B]">{formatRp(total)}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                DP 50%: <strong>{formatRp(Math.round(total / 2))}</strong>
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#E8D9C1] bg-white/80 shadow-[0_10px_40px_-15px_rgba(41,28,14,0.15)] backdrop-blur">
              <div className="flex items-center gap-2 border-b border-[#E8D9C1] px-5 py-3">
                <MapPin className="size-4 text-[#6E473B]" aria-hidden="true" />
                <h3 className="font-serif text-base font-semibold">Lokasi Kami</h3>
              </div>
              <iframe
                title="Lokasi Warung Makan Selera Anda"
                src={MAPS_EMBED}
                className="h-56 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={MAPS_LINK}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-5 py-3 text-sm font-medium text-[#6E473B] transition hover:bg-[#F3E7D3]"
              >
                Buka di Google Maps
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  min,
  value,
  onChange,
  error,
  required,
  inputRef,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  min?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
  inputRef?: (el: HTMLInputElement | null) => void;
}) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        ref={inputRef}
        aria-invalid={!!error}
        aria-describedby={errorId}
        aria-required={required}
        className={`rounded-xl border-[#E8D9C1] bg-white/70 ${error ? "border-destructive focus-visible:ring-destructive" : ""}`}
      />
      {error && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
