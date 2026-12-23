import Link from "next/link";
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { getApprovedReviews, getBanners, getCategories, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { StackBuilder } from "@/components/StackBuilder";

export const dynamic = "force-dynamic";

const MARQUEE_ITEMS = [
  "NABL LAB CERTIFIED",
  "0g ADDED SUGAR",
  "300mg EXPLOSIVE CAFFEINE",
  "3g PURE CREATINE",
  "FREE EXPRESS SHIPPING ₹999+",
  "MADE IN INDIA • FORMULATED IN USA",
];

export default async function HomePage() {
  const banners = await getBanners(true);
  const hero = banners[0] || {
    title: "Fuel Your Obsession. Dominate Every Rep.",
    subtitle:
      "Lab-certified Creatine Monohydrate, high-stim Dumbbell Charge Pre-Workout, and performance essentials crafted for Indian athletes.",
    cta_text: "Shop Bestsellers",
    cta_link: "/shop",
    image: "/images/pre-workout/02-explosive.jpg",
    badge: "PRO QUALITY • PRO PERFORMANCE • PRO RESULT",
  };

  const [categories, bestsellersRes, newArrivalsRes, featuredRes, allProductsRes, reviews] =
    await Promise.all([
      getCategories(),
      getProducts({ bestseller: true, limit: 4 }),
      getProducts({ newArrival: true, limit: 4 }),
      getProducts({ featured: true, limit: 4 }),
      getProducts({ limit: 6 }),
      getApprovedReviews(undefined, 3),
    ]);

  const bestsellers = bestsellersRes.products;
  const newArrivals = newArrivalsRes.products;
  const featured = featuredRes.products;
  const allProducts = allProductsRes.products;

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 1. SuperYou-inspired High-Contrast Editorial Split Hero */}
      <section className="bg-[#0A0A0A] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-up">
            {hero.badge && (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[11px] font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {hero.badge}
              </span>
            )}

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.06]">
              {hero.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-neutral-300 leading-relaxed max-w-xl">
              {hero.subtitle}
            </p>

            {/* Quick Stat Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "27g Whey Isolate",
                "3g Pure Creatine",
                "300mg Pre-Workout",
                "0g Added Sugar",
              ].map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white"
                >
                  {pill}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={hero.cta_link || "/shop"}
                className="px-7 py-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm inline-flex items-center gap-2 transition-all shadow-lg shadow-red-600/30"
              >
                {hero.cta_text || "Shop Now"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?category=creatine-amino"
                className="px-7 py-3.5 rounded-full bg-white text-[#0A0A0A] hover:bg-neutral-200 font-bold text-sm transition-colors"
              >
                Shop Creatine
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> NABL Lab Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Free Shipping ₹999+
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 100% Authentic D2C
              </span>
            </div>
          </div>

          {/* Right Showcase Card (Full-bleed crisp hero framing) */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden bg-[#141416] border border-white/15 shadow-2xl aspect-[4/3] sm:aspect-[16/11]">
              <img
                src={hero.image}
                alt={hero.title}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-auto bg-[#0A0A0A]/90 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center font-display font-black text-xs shrink-0">
                  4.9★
                </div>
                <div className="text-xs">
                  <p className="font-bold text-white">1,20,000+ Indian Athletes</p>
                  <p className="text-neutral-400 text-[11px]">Verified Purity & Fast Delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Scrolling D2C Marquee Ticker */}
      <div className="-mt-14 sm:-mt-20 bg-red-600 text-white py-3 overflow-hidden border-y border-red-500">
        <div className="animate-marquee flex items-center gap-8 text-xs font-extrabold uppercase tracking-widest">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 shrink-0">
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. Featured Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
              Shop By Goal
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Explore Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-bold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-3xl border border-[#E4E4E7] p-4 flex flex-col items-center text-center hover:border-red-500 hover:shadow-lg transition-all"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-b from-white to-[#F4F4F6] border border-[#E4E4E7]/70 overflow-hidden mb-3 p-2 flex items-center justify-center">
                <img
                  src={cat.image || "/images/whey-isolate.jpg"}
                  alt={cat.name}
                  className="w-full h-full object-contain drop-shadow-sm group-hover:scale-108 transition-transform duration-300"
                />
              </div>
              <h3 className="font-display font-bold text-xs sm:text-sm text-[#0A0A0A] group-hover:text-red-600">
                {cat.name}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                {cat.product_count || 0} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Best-Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
              Athlete Favorites
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Best-Selling Formulas
            </h2>
          </div>
          <Link
            href="/shop?sort=popularity"
            className="text-xs sm:text-sm font-bold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            Shop All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. Interactive Build Your Own Stack (SuperYou-Inspired) */}
      <StackBuilder products={allProducts} />

      {/* 6. Special Offers & Stack Codes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0A0A0A] via-[#17171A] to-[#260D0D] text-white p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center border border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/25 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" /> Exclusive Stack Deals
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl">
              Save Up To 20% On Your Monthly Stack
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base max-w-xl">
              Apply these verified codes at checkout for instant savings on all Dumboholic supplements & shakers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {[
                { code: "DUMBO10", desc: "10% Off above ₹999" },
                { code: "FIRST250", desc: "Flat ₹250 Off ₹1,499+" },
                { code: "VIP20", desc: "20% Off above ₹3,999" },
              ].map((c) => (
                <div key={c.code} className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15">
                  <p className="font-mono font-bold text-red-400 text-sm">{c.code}</p>
                  <p className="text-[11px] text-neutral-300">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex lg:justify-end">
            <Link
              href="/shop"
              className="px-8 py-4 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors shadow-xl"
            >
              Claim Offer & Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-1">
              Fresh From The Lab
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="text-xs sm:text-sm font-bold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            Explore New <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. Why Choose Dumboholic */}
      <section className="bg-white border-y border-[#E4E4E7] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-2">
              Clean Label Standard
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Why Athletes Switch To Dumboholic
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[
              {
                icon: FlaskConical,
                title: "NABL Lab Certified",
                desc: "Every batch tested for heavy metals, amino spiking & protein purity.",
              },
              {
                icon: ShieldCheck,
                title: "100% Direct-to-You",
                desc: "Zero middlemen or counterfeit risk. Shipped straight from our warehouse.",
              },
              {
                icon: Award,
                title: "Clinical Dosages",
                desc: "Full label transparency—no proprietary blends or cheap fillers.",
              },
              {
                icon: Truck,
                title: "48-Hr Metro Delivery",
                desc: "Free express pan-India shipping above ₹999 with live tracking.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-4 sm:p-6 rounded-3xl bg-[#F8F8FA] border border-[#E4E4E7] space-y-2.5 sm:space-y-3"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#0A0A0A] text-red-500 flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm sm:text-lg text-[#0A0A0A]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
              Curated Stacks
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Featured Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-bold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            Full Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 10. Verified Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
            Verified Buyers
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
            Real Results. Real Athletes.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl border border-[#E4E4E7] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <h3 className="font-display font-bold text-base text-[#0A0A0A]">{rev.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-[#F1F1F4] flex items-center justify-between text-xs">
                <span className="font-bold text-[#0A0A0A]">{rev.author_name}</span>
                <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Purchase
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Brand Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-[#E4E4E7] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="p-7 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600">Our Story</p>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#0A0A0A]">
              Built To Raise The Standard Of Indian Sports Nutrition
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Dumboholic started with a simple mission: replace hidden sugars and under-dosed blends with clean, NABL-lab verified sports nutrition you can trust down to every single scoop.
            </p>
            <div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0A0A0A] text-white text-sm font-bold hover:bg-red-600 transition-colors"
              >
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="bg-[#0A0A0A] min-h-[260px] flex items-center justify-center p-6">
            <img
              src="/images/logo-full.jpg"
              alt="Dumboholic Nutrition Lab"
              className="w-full max-w-sm object-contain rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* 12. Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0A0A0A] text-white p-7 sm:p-14 text-center space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-red-500">
            Dumboholic Insider Club
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl">
            Get Early Access & 10% Off Your First Tub
          </h2>
          <p className="text-neutral-400 text-sm max-w-lg mx-auto">
            Join 45,000+ lifters receiving training guides, new drops, and members-only stack discounts.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* 13. Social Community */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
              Community
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Train With @dumboholic.in
            </h2>
          </div>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0A0A0A] hover:text-red-600"
          >
            <Camera className="w-4 h-4" /> Follow Us
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            { src: "/images/creatine/02-lifestyle.jpg", label: "Daily 3g Strength Stack" },
            { src: "/images/pre-workout/03-watermelon-shaker.jpg", label: "Dumbbell Charge Pump" },
            { src: "/images/shaker/07-ready-routine.jpg", label: "The Dumbbell Pro Shaker" },
            { src: "/images/vitamins.jpg", label: "Nighttime Recovery" },
          ].map((post) => (
            <Link
              key={post.label}
              href="/shop"
              className="group relative aspect-square rounded-3xl overflow-hidden bg-white border border-[#E4E4E7]"
            >
              <img
                src={post.src}
                alt={post.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span className="text-white text-xs font-bold">{post.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
