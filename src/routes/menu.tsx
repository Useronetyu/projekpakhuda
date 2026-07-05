import { createFileRoute } from "@tanstack/react-router";
import heroImg from "@/assets/fotoresto.jpg";
import sateImg from "@/assets/sate-kambing.jpg";
import guleImg from "@/assets/gule-kambing.jpg";
import tongsengImg from "@/assets/tongseng.jpg";
import sumsumImg from "@/assets/sop-sumsum.jpg";
import sopKakiImg from "@/assets/sop-kaki.jpg";
import sopDagingImg from "@/assets/sop-daging.jpg";
import esJerukImg from "@/assets/es-jeruk.jpg";
import esTehImg from "@/assets/es-teh.jpg";
import kopiImg from "@/assets/kopi.jpg";
import airImg from "@/assets/air-putih.jpg";
import { SatayDivider } from "@/components/SatayDivider";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Beef, Leaf, ChefHat, ThumbsUp, Star } from "lucide-react";
import { useCart, formatRp } from "@/lib/cart";
import { toast } from "sonner";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Warung Makan Selera Anda" },
      { name: "description", content: "Pesan sate kambing, gule, tongseng, dan sop kambing khas Kebumen." },
      { property: "og:title", content: "Menu — Warung Makan Selera Anda" },
    ],
  }),
  component: Menu,
});

type Item = { id: string; name: string; desc?: string; price: number; img: string };

const sate: Item[] = [
  { id: "sate-biasa", name: "Sate Kambing (Biasa)", desc: "Potongan daging kambing pilihan dengan bumbu khas yang meresap.", price: 32000, img: sateImg },
  { id: "sate-spesial", name: "Sate Kambing (Spesial)", desc: "Bagian terbaik dengan bumbu lebih kaya dan aroma menggoda.", price: 37000, img: sateImg },
  { id: "sate-setengah", name: "Sate Kambing (1/2 Porsi)", desc: "Porsi pas untuk yang ingin mencicipi.", price: 18000, img: sateImg },
  { id: "sate-tanpa-lemak", name: "Sate Kambing (Tanpa Lemak)", desc: "Daging murni tanpa lemak — empuk dan gurih.", price: 35000, img: sateImg },
];
const santan: Item[] = [
  { id: "gule", name: "Gule Kambing", desc: "Kuah santan kental, kaya rempah, gurih sempurna.", price: 22000, img: guleImg },
  { id: "tongseng", name: "Tongseng Kambing", desc: "Perpaduan daging kambing dengan sayur dan bumbu khas.", price: 23000, img: tongsengImg },
  { id: "sop-balungan", name: "Sop Balungan Kambing", desc: "Tulang kambing berkuah kaldu hangat menggugah selera.", price: 21000, img: sumsumImg },
];
const bening: Item[] = [
  { id: "sop-kaki", name: "Sop Kaki Kambing", desc: "Kaldu bening, kaki kambing empuk, hangat dan menyehatkan.", price: 32000, img: sopKakiImg },
  { id: "sop-daging", name: "Sop Daging Kambing", desc: "Daging kambing dengan kuah bening yang segar.", price: 25000, img: sopDagingImg },
];
const minuman: Item[] = [
  { id: "es-jeruk", name: "Es Jeruk", price: 5000, img: esJerukImg },
  { id: "es-jeruk-manis", name: "Es Jeruk Manis", price: 5000, img: esJerukImg },
  { id: "jeruk-hangat", name: "Jeruk Hangat", price: 5000, img: esJerukImg },
  { id: "es-teh-manis", name: "Es Teh Manis", price: 4000, img: esTehImg },
  { id: "es-teh-tawar", name: "Es Teh Tawar", price: 3000, img: esTehImg },
  { id: "teh-hangat", name: "Teh Hangat", price: 3000, img: esTehImg },
  { id: "kopi-hitam", name: "Kopi Hitam", price: 4000, img: kopiImg },
  { id: "air-botol", name: "Air Minum Botol", price: 4000, img: airImg },
  { id: "es-batu", name: "Es Batu", price: 1000, img: airImg },
  { id: "air-putih", name: "Air Putih", price: 1000, img: airImg },
];

function MenuCard({ item }: { item: Item }) {
  const { add } = useCart();
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-accent text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="aspect-[4/3] overflow-hidden">
        <img src={item.img} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h4 className="font-serif text-lg font-bold">{item.name}</h4>
        {item.desc && <p className="mt-1.5 line-clamp-2 text-xs text-white/80">{item.desc}</p>}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-serif text-lg font-bold">{formatRp(item.price)}</span>
          <Button
            size="sm"
            onClick={() => { add(item); toast.success(`${item.name} ditambahkan`); }}
            className="rounded-full bg-brand text-brand-foreground hover:bg-brand/90"
          >
            <ShoppingCart className="mr-1.5 size-3.5" /> Pesan
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, subtitle, items, icon: Icon, cols = 2 }: {
  title: string; subtitle: string; items: Item[]; icon: React.ComponentType<{ className?: string }>; cols?: 2 | 3;
}) {
  return (
    <section className="mt-14">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-accent text-white">
          <Icon className="size-5" />
        </span>
        <div>
          <h3 className="font-serif text-2xl font-bold text-accent">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className={`mt-6 grid gap-5 ${cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
        {items.map((i) => <MenuCard key={i.id} item={i} />)}
      </div>
    </section>
  );
}

const trust = [
  { icon: Beef, title: "Daging Segar", body: "Daging kambing pilihan setiap hari" },
  { icon: Leaf, title: "Rempah Tradisional", body: "Bumbu khas warisan Nusantara" },
  { icon: ChefHat, title: "Cook Sempurna", body: "Proses masak higienis dan penuh cinta" },
  { icon: ThumbsUp, title: "Rasa Terbaik", body: "Kelezatan yang selalu kami jaga" },
];

function Menu() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 backdrop-blur-md bg-cream/55" />
        </div>
        <div className="container-x flex min-h-[40vh] flex-col items-center justify-center py-16 text-center">
          <h1 className="font-serif text-4xl font-bold text-brand md:text-5xl">MENU KAMI</h1>
          <SatayDivider className="mt-6 text-brand" />
          <p className="mt-4 max-w-xl text-primary">
            Berbagai pilihan hidangan kambing dengan cita rasa khas dan bumbu tradisional terbaik.
          </p>
        </div>
      </section>

      <div className="container-x py-12">
        <Section title="Menu Sate" subtitle="Sate kambing pilihan dengan bumbu meresap dan daging yang empuk" items={sate} icon={Beef} />
        <Section title="Menu Kuah Santan" subtitle="Hidangan kuah santan gurih khas rempah pilihan" items={santan} icon={Soup} />
        <Section title="Menu Kuah Bening" subtitle="Kuah bening segar dan ringan, cocok untuk segala suasana" items={bening} icon={SoupBowl} />
        <Section title="Minuman" subtitle="Pilihan minuman segar dan hangat untuk semua selera" items={minuman} icon={Cup} cols={3} />

        {/* Trust badges */}
        <section className="mt-20">
          <SatayDivider className="text-brand" />
          <h3 className="mt-4 text-center font-serif text-2xl font-bold text-brand">Nikmati Hidangan Kami</h3>
          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
            {trust.map((t) => (
              <div key={t.title} className="text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-full bg-cream text-brand">
                  <t.icon className="size-6" />
                </div>
                <p className="mt-3 font-serif text-base font-bold text-brand">{t.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pairing banner */}
        <section className="mt-16 grid items-center gap-6 overflow-hidden rounded-3xl bg-secondary p-8 md:grid-cols-[1fr_240px] md:p-10">
          <div>
            <p className="font-serif text-sm text-accent">Sempurna dengan</p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-brand md:text-3xl">Sate Kambing</h3>
            <p className="mt-3 max-w-md text-sm text-foreground/80">
              Cocok dinikmati bersama kuah bening hangat dan nasi putih hangat untuk pengalaman makan paling
              memuaskan.
            </p>
          </div>
          <img src={sateImg} alt="Sate" loading="lazy" className="h-40 w-full rounded-2xl object-cover md:h-44" />
        </section>

        {/* Testimonial */}
        <section className="mt-12 rounded-3xl bg-cream p-8 md:p-12">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <div className="flex gap-0.5 text-yellow-500">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-5 fill-current" />)}
            </div>
            <p className="font-serif text-lg italic text-brand md:text-xl">
              "Daging satenya empuk dan tidak alot, bahkan tidak ada aroma prengus dari kambingnya. Selalu jadi
              pilihan keluarga kami!"
            </p>
            <p className="font-script text-2xl text-accent">— Angeline</p>
          </div>
        </section>
      </div>
    </>
  );
}

// Inline tiny icons to avoid extra imports
function Soup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M3 11h18a8 8 0 0 1-16 0Z" strokeLinejoin="round" /><path d="M9 7c0-1 1-1 1-2s-1-1-1-2M13 7c0-1 1-1 1-2s-1-1-1-2" />
    </svg>
  );
}
function SoupBowl({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M2 12h20M4 12a8 8 0 0 0 16 0" /><path d="M9 6c1 1 0 2 1 3M14 5c1 1 0 2 1 3" />
    </svg>
  );
}
function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M6 4h12l-1 14a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3L6 4Z" /><path d="M9 1v3M12 1v3M15 1v3" />
    </svg>
  );
}
