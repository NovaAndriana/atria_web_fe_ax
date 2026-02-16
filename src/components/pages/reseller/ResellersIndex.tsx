import Image from "next/image";
import JoinResellerButton from "./JoinResellerButton";
import { generateCloudfrontUrl } from "@/utils/url";

const communitySlides = [
  {
    id: 1,
    image: generateCloudfrontUrl("/web-assets/images/friends.jpg"),
    title: "Teman Baru, Ilmu Baru",
  },
  {
    id: 2,
    image: generateCloudfrontUrl("/web-assets/images/learning.jpg"),
    title: "Belajar Bareng dan Berbagi",
  },
];

const brands = [
  "Luxe Living",
  "Modernica",
  "Scandi Style",
  "Urban Oasis",
  "Heritage Home",
  "Eco Elements",
];

export default function ResellersIndex() {
  return (
    <div className="bg-white text-gray-800 font-sans">
      <div className="bg-amber-100 text-amber-800 text-sm py-3 px-6 text-center font-medium">
        Mau info promo terbaru? Join ke saluran WhatsApp Atria,{" "}
        <a
          href="https://api.whatsapp.com/send/?phone=%2B628179906696&text=saya+mau+bertanya+tentang+suatu+hal&type=phone_number&app_absent=0."
          className="font-semibold underline hover:text-sky-600 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          klik disini!
        </a>
      </div>

      <section className="w-full bg-yellow-50">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-12 px-6 py-20 md:py-28">
          {/* Text content */}
          <div className="flex flex-col justify-center text-left">
            <h1 className="font-bold text-4xl sm:text-5xl lg:text-6xl mb-6 text-gray-900">
              Daftar 1 menit buat dapetin jutaan rupiah
            </h1>
            <p className="text-lg text-gray-700 mb-10 max-w-xl mx-auto md:mx-0">
              Wujudkan harapan untuk nambah penghasilan, dibimbing mentor
              berpengalaman sampai jadi sultan!
            </p>
            {/* Simplified button group */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start items-center">
              <JoinResellerButton label="Gabung Sekarang" />
            </div>
          </div>
          {/* Image */}
          <div className="flex justify-center items-center">
            <Image
              src={"https://img.atriafurnishing.co.id/etc/uploads/Program Affiliate.webp"}
              alt="Joyful Atria affiliate"
              width={500}
              height={500}
              className="object-cover rounded-lg shadow-sm"
              priority
            />
          </div>
        </div>
      </section>

      {/* --- Brand Section --- */}
      {/* Renamed id to be more descriptive. Added more vertical padding for separation. */}
      {/* <section id="brand-partners" className="py-20 md:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
            Brand Furnitur Ternama
          </h2>
          <p className="text-lg text-gray-600 mb-12">
            Kami bekerja sama dengan brand-brand terbaik di industri furnitur.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {brands.map((brand, idx) => (
              <div
                key={idx}
                className="bg-slate-50 px-5 py-3 rounded-md border border-slate-200"
              >
                <p className="text-base font-medium text-gray-700 tracking-wide">
                  {brand}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      <section id="keuntungan" className="py-20 md:py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 tracking-tight">
            Kenapa Harus Jadi Affiliate Atria?
          </h2>
          <figure>
            <Image
              src={generateCloudfrontUrl("/web-assets/images/michelle.jpg")}
              alt="Potret Aisha Putri"
              width={64}
              height={64}
              className="rounded-full size-16 mb-5 object-cover mx-auto"
            />
            <blockquote>
              <p className="text-xl font-medium text-gray-800 leading-relaxed">
                &ldquo;Bergabung sebagai affiliate di Atria membuka peluang dan
                memberikan dukungan penuh untuk mengembangkan bisnis saya.
                Prosesnya sangat mudah dan menguntungkan!&rdquo;
              </p>
            </blockquote>
            <figcaption className="mt-6">
              <div className="font-semibold text-gray-900">Michelle Putri</div>
              <div className="text-sm text-gray-600 mt-1">
                Affiliate Atria Sejak 2023
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">
              Komunitas Belajar Bisnis Paling Seru
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Tambah teman, ilmu, dan tentunya cuan dengan bergabung di
              komunitas eksklusif Atria.
            </p>
          </div>
          {/* Cleaned up the community card grid. */}
          <div className="grid md:grid-cols-2 gap-8">
            {communitySlides.map((slide) => (
              <div key={slide.id}>
                <div className="bg-white rounded-sm overflow-hidden relative">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    width={500}
                    height={300}
                    className="object-cover h-72 w-full"
                  />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <h3 className="text-white text-lg md:text-2xl font-semibold">
                      {slide.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-12">
            <a
              href="https://api.whatsapp.com/send/?phone=%2B628179906696&text=saya+mau+join+komunitas+Atria+Affiliate!&type=phone_number&app_absent=0."
              className="inline-block text-center font-semibold bg-black text-white py-3 px-6 rounded-sm text-sm"
              target="_blank"
              rel="noopener noreferrer"
            >
              Join Komunitas Atria Affiliate
            </a>
          </div>
        </div>
      </section>

      <section className="bg-amber-100">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 tracking-tight">
            Siap Menjemput Komisi?
          </h2>
          <p className="text-lg text-amber-800 mb-8 text-pretty max-w-lg mx-auto">
            Gabung jadi affiliate sekarang dan mulai hasilkan keuntungan dari
            rumah. Daftar dalam satu menit!
          </p>
          <JoinResellerButton label="Daftar di Sini" />
        </div>
      </section>
    </div>
  );
}
