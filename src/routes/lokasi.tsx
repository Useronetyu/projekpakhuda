import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import heroImg from "@/assets/fotoresto.jpg";
import { SatayDivider } from "@/components/SatayDivider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/lokasi")({
  head: () => ({
    meta: [
      { title: "Lokasi & Kontak — Warung Makan Selera Anda" },
      { name: "description", content: "Lokasi dan kontak Warung Makan Selera Anda di Kebumen." },
      { property: "og:title", content: "Lokasi — Warung Makan Selera Anda" },
    ],
  }),
  component: Lokasi,
});

const schema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(100),
  hp: z.string().trim().min(8, "Nomor HP tidak valid").max(20),
  alamat: z.string().trim().min(1, "Alamat wajib diisi").max(300),
  email: z.string().trim().email("Email tidak valid").max(255),
  catatan: z.string().trim().max(1000).optional(),
});

function Lokasi() {
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Form tidak valid");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Pesan terkirim! Kami akan segera menghubungi Anda.");
      (e.target as HTMLFormElement).reset();
    }, 700);
  };

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 backdrop-blur-md bg-cream/55" />
        </div>
        <div className="container-x flex min-h-[45vh] flex-col items-center justify-center py-16 text-center">
          <h1 className="font-serif text-4xl font-bold text-brand md:text-5xl">Contact Us</h1>
          <SatayDivider className="mt-6 text-brand" />
          <p className="mt-6 max-w-2xl italic text-primary">
            "Lebih dari sekadar tempat makan, kami adalah rumah bagi pecinta kuliner tradisional. Masakan
            segar, tempat yang nyaman, dan rasa yang tak terlupakan."
          </p>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="overflow-hidden rounded-3xl shadow-md ring-1 ring-border">
          <iframe
            title="Lokasi Warung Makan Selera Anda"
            src="https://www.google.com/maps?q=Jl.+Pahlawan+No.117,+Kebumen&output=embed"
            className="h-[400px] w-full border-0"
            loading="lazy"
          />
        </div>
      </section>

      <section className="container-x pb-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 flex justify-center">
            <span className="rounded-full bg-accent px-10 py-3 font-serif text-lg text-white shadow">
              Contact Us
            </span>
          </div>
          <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
            <Field label="Nama:" name="nama" />
            <Field label="No HP:" name="hp" type="tel" />
            <Field label="Alamat:" name="alamat" full />
            <Field label="Email:" name="email" type="email" full />
            <div className="sm:col-span-2">
              <Label className="mb-2 block font-serif text-base text-brand">Catatan:</Label>
              <Textarea
                name="catatan"
                rows={5}
                className="rounded-2xl border-0 bg-tan/70 text-brand placeholder:text-brand/60 focus-visible:ring-accent"
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                type="submit"
                disabled={loading}
                className="rounded-full bg-accent px-8 py-6 text-base font-medium text-white shadow-md hover:bg-accent/90"
              >
                <Send className="mr-2 size-4" />
                {loading ? "Mengirim..." : "Kirim Pesan"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

function Field({ label, name, type = "text", full = false }: { label: string; name: string; type?: string; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <Label className="mb-2 block font-serif text-base text-brand">{label}</Label>
      <Input
        name={name}
        type={type}
        className="h-12 rounded-2xl border-0 bg-tan/70 text-brand placeholder:text-brand/60 focus-visible:ring-accent"
      />
    </div>
  );
}
