import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/fotoresto.jpg";
import sateImg from "@/assets/sate-kambing.jpg";
import guleImg from "@/assets/gule-kambing.jpg";
import sumsumImg from "@/assets/sop-sumsum.jpg";
import { SatayDivider } from "@/components/SatayDivider";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beranda — Warung Makan Selera Anda" },
      { name: "description", content: "Cita rasa otentik sate kambing khas Kebumen di Warung Makan Selera Anda." },
      { property: "og:title", content: "Warung Makan Selera Anda" },
      { property: "og:description", content: "Hidangan rumahan spesial dengan bumbu pilihan." },
    ],
  }),
  component: Home,
});

const features = [
  {
    title: "SI MANIS GURIH YANG JUARA",
    body: "Perpaduan sempurna daging empuk dan bumbu rempah yang karamel. Sekali coba, pasti ingin nambah lagi!",
    img: sateImg,
    reverse: false,
  },
  {
    title: "Gurihnya Gule Khas Kebumen",
    body: "Kuah hangat yang mantap dan daging yang tidak prengus. Cocok dinikmati dengan nasi hangat atau potongan lontong bersama keluarga.",
    img: guleImg,
    reverse: true,
  },
  {
    title: "Gurihnya Mantap Nagih Terus",
    body: "Pecinta sumsum wajib coba! Sop tulang kambing dengan kuah kaldu asli yang gurih alami dan aroma jeruk nipis yang segar. Pas banget dinikmati selagi hangat.",
    img: sumsumImg,
    reverse: false,
  },
];

function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 backdrop-blur-md bg-cream/55" />
        </div>
        <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
          <h1 className="max-w-3xl font-serif text-4xl font-bold leading-tight text-brand md:text-6xl">
            Nikmati Cita Rasa Otentik<br className="hidden md:block" /> di Setiap Suapan.
          </h1>
          <SatayDivider className="mt-8 text-brand" />
          <p className="mt-6 max-w-2xl text-base text-primary md:text-lg">
            Hidangan rumahan spesial yang dimasak dengan bumbu pilihan dan sepenuh hati. Tempat ternyaman untuk
            makan bareng keluarga dan sahabat.
          </p>
          <Link
            to="/menu"
            className="mt-10 inline-flex items-center justify-center rounded-full bg-accent px-10 py-4 text-base font-medium text-white shadow-lg transition hover:bg-accent/90 hover:shadow-xl"
          >
            Lihat Menu Kami
          </Link>
        </div>
      </section>

      {/* Featured */}
      <section className="container-x py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-brand md:text-4xl">Menu Juara yang Bikin Kangen</h2>
          <p className="mt-4 italic text-muted-foreground">
            "Dari resep rahasia keluarga hingga bahan pilihan, inilah deretan menu paling favorit yang selalu
            dicari pelanggan kami."
          </p>
        </div>

        <div className="mt-16 space-y-20 md:space-y-28">
          {features.map((f) => (
            <div
              key={f.title}
              className={`grid items-center gap-10 md:grid-cols-2 md:gap-16 ${
                f.reverse ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className={f.reverse ? "md:text-right" : ""}>
                <h3 className="font-serif text-2xl font-bold uppercase leading-tight text-brand md:text-3xl">
                  {f.title}
                </h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-foreground/80 md:text-lg">
                  {f.body}
                </p>
              </div>
              <div className="flex justify-center">
                <div className="relative aspect-square w-64 overflow-hidden rounded-full ring-[10px] ring-tan md:w-80">
                  <img src={f.img} alt={f.title} loading="lazy" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
