import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/fotoresto.jpg";
import diningImg from "@/assets/fotokelompok.jpg";
import prepImg from "@/assets/prep.jpg";
import { SatayDivider } from "@/components/SatayDivider";
import { Soup, ChefHat, Leaf } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Tentang Kami — Warung Makan Selera Anda" },
      { name: "description", content: "Cerita di balik Warung Makan Selera Anda — sate kambing khas Kebumen." },
      { property: "og:title", content: "Tentang — Warung Makan Selera Anda" },
    ],
  }),
  component: About,
});

const cards = [
  { icon: Soup, title: "Cita Rasa Tradisional", body: "Tekstur kuah kental, bumbu meresap sempurna, dijamin memuaskan lidah Anda." },
  { icon: ChefHat, title: "Bahan Segar Pilihan", body: "Kami menggunakan rempah segar dan bahan pokok lokal, rasa murni Indonesia." },
  { icon: Leaf, title: "Kesegaran yang Terjamin", body: "Daging kambing dipotong dan diolah langsung setiap hari, tanpa pembekuan lama." },
];

function About() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 backdrop-blur-md bg-cream/55" />
        </div>
        <div className="container-x flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
          <h1 className="font-serif text-3xl font-bold text-brand md:text-5xl">
            Selera Utama Khas Kebumen<br className="hidden md:block" /> Di Setiap Rasa
          </h1>
          <SatayDivider className="mt-8 text-brand" />
          <p className="mt-6 max-w-2xl italic text-primary">
            "Lebih dari sekadar tempat makan, kami adalah rumah bagi pecinta kuliner tradisional. Masakan
            segar, tempat yang nyaman, dan rasa yang tak terlupakan."
          </p>
        </div>
      </section>

      <section className="container-x grid items-center gap-12 py-20 md:grid-cols-2">
        <div>
          <p className="font-script text-3xl text-accent">Cerita Kami</p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-brand md:text-4xl">
            Tentang Warung Makan Selera Anda
          </h2>
          <p className="mt-6 text-base leading-relaxed text-foreground/80">
            Sate Kambing Selera Anda hadir sebagai destinasi kuliner khas Kebumen yang menyajikan kelezatan
            sate kambing dengan cita rasa autentik dan bumbu turun-temurun. Berlokasi strategis di depan Rita
            Pasaraya, kami berkomitmen menggunakan daging kambing pilihan yang segar, diolah dengan teknik
            khusus untuk menghasilkan sate yang empuk, gurih, dan bebas bau prengus.
          </p>
        </div>
        <div className="rounded-3xl ring-4 ring-accent/70 overflow-hidden">
          <img src={diningImg} alt="Suasana warung" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </div>
      </section>

      <section className="container-x grid gap-6 pb-20 md:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="rounded-2xl bg-accent p-7 text-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
            <div className="grid size-14 place-items-center rounded-xl bg-cream text-brand">
              <c.icon className="size-7" />
            </div>
            <h3 className="mt-5 font-serif text-xl font-bold">{c.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/90">{c.body}</p>
          </div>
        ))}
      </section>

      <section className="container-x grid items-center gap-12 pb-24 md:grid-cols-2">
        <div className="rounded-3xl ring-4 ring-accent/70 overflow-hidden md:order-1">
          <img src={prepImg} alt="Persiapan daging segar" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className="md:order-2">
          <h2 className="font-serif text-3xl font-bold text-brand md:text-4xl">Kesegaran yang Terjamin</h2>
          <p className="mt-6 text-base leading-relaxed text-foreground/80">
            Kami hanya menggunakan daging kambing pilihan yang dipotong dan diolah langsung setiap hari. Tanpa
            proses pembekuan lama, untuk memastikan tekstur yang empuk dan sari rasa daging yang tetap terjaga
            hingga ke meja Anda.
          </p>
        </div>
      </section>
    </>
  );
}
