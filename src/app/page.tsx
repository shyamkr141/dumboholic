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

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const banners = await getBanners(true);
  const hero = banners[0] || {
    title: "Precision Nutrition. Zero Compromise.",
    subtitle:
      "Lab-certified whey isolates, clinical pre-workouts, and daily recovery essentials crafted for Indian athletes.",
    cta_text: "Shop Bestsellers",
    cta_link: "/shop",
    image: "/images/hero-banner.jpg",
    badge: "NEW SEASON DROP • UP TO 25% OFF",
  };

  const [categories, bestsellersRes, newArrivalsRes, featuredRes, reviews] = await Promise.all([
    getCategories(),
    getProducts({ bestseller: true, limit: 4 }),
    getProducts({ newArrival: true, limit: 4 }),
    getProducts({ featured: true, limit: 4 }),
    getApprovedReviews(undefined, 3),
  ]);
  const bestsellers = bestsellersRes.products;
  const newArrivals = newArrivalsRes.products;
  const featured = featuredRes.products;

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 5. Hero Banner */}
      <section className="relative bg-[#0A0A0A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={hero.image}
            alt={hero.title}
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 lg:py-32">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            {hero.badge && (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {hero.badge}
              </span>
            )}
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08]">
              {hero.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
              {hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={hero.cta_link || "/shop"}
                className="px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-[#0A0A0A] font-bold text-sm inline-flex items-center gap-2 transition-all shadow-lg shadow-red-600/30"
              >
                {hero.cta_text || "Shop Now"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?category=whey-protein"
                className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm transition-colors"
              >
                Explore Whey Isolate
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-neutral-300">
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
        </div>
      </section>

      {/* 6. Featured Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
              Shop By Goal
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0A0A0A]">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-semibold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl border border-[#E4E4E7] p-4 flex flex-col items-center text-center hover:border-red-600 hover:shadow-lg transition-all"
            >
              <div className="w-24 h-24 rounded-2xl bg-[#F5F5F7] overflow-hidden mb-3">
                <img
                  src={cat.image || "/images/whey-isolate.jpg"}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="font-display font-bold text-sm text-[#0A0A0A] group-hover:text-red-600">
                {cat.name}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                {cat.product_count || 0} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Best-Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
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
            className="text-sm font-semibold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1"
          >
            Shop Bestsellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 9. Special Offers & Discount Banner Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#0A0A0A] via-[#171D26] to-[#1F160C] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center border border-white/10">
          <div className="lg:col-span-2 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" /> Limited Time Stack Offers
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl">
              Save Up To 20% On Your Monthly Stack
            </h2>
            <p className="text-neutral-300 text-sm sm:text-base max-w-xl">
              Apply these verified codes at checkout for instant savings on all Dumboholic supplements and accessories.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                <p className="font-mono font-bold text-amber-400 text-sm">DUMBO10</p>
                <p className="text-[11px] text-neutral-300">10% Off above ₹999</p>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                <p className="font-mono font-bold text-amber-400 text-sm">FIRST250</p>
                <p className="text-[11px] text-neutral-300">Flat ₹250 Off ₹1,499+</p>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                <p className="font-mono font-bold text-amber-400 text-sm">VIP20</p>
                <p className="text-[11px] text-neutral-300">20% Off above ₹3,999</p>
              </div>
            </div>
          </div>
          <div className="flex lg:justify-end">
            <Link
              href="/shop"
              className="px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-[#0A0A0A] font-bold text-sm inline-flex items-center gap-2 transition-colors shadow-xl"
            >
              Claim Offer & Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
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
            className="text-sm font-semibold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1"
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

      {/* 11. Why Choose Dumboholic */}
      <section className="bg-white border-y border-[#E4E4E7] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-2">
              The Dumboholic Promise
            </p>
            <h2 className="font-display font-extrabold text-3xl text-[#0A0A0A]">
              Why 1,20,000+ Athletes Trust Dumboholic
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {[
              {
                icon: FlaskConical,
                title: "NABL Lab Certified",
                desc: "Every batch undergoes heavy-metal, amino-spiking, and protein-purity testing.",
              },
              {
                icon: ShieldCheck,
                title: "100% Direct-to-You",
                desc: "Zero middlemen or counterfeit risk. Shipped straight from our climate-controlled facility.",
              },
              {
                icon: Award,
                title: "Clinical Dosages",
                desc: "Full label transparency—no proprietary blends, no fillers, no maltodextrin.",
              },
              {
                icon: Truck,
                title: "48-Hr Metro Delivery",
                desc: "Free express pan-India shipping above ₹999 with real-time order tracking.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-[#F5F5F7] border border-[#E4E4E7] space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#0A0A0A] text-amber-400 flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#0A0A0A]">{item.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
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
            className="text-sm font-semibold text-[#0A0A0A] hover:text-red-600 inline-flex items-center gap-1"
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

      {/* 12. Customer Reviews & Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-red-600 mb-1">
            Verified Buyers
          </p>
          <h2 className="font-display font-extrabold text-3xl text-[#0A0A0A]">
            Real Results. Real Athletes.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-[#E4E4E7] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-red-400" />
                  ))}
                </div>
                <h3 className="font-display font-bold text-base text-[#0A0A0A]">{rev.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-between text-xs">
                <span className="font-bold text-[#0A0A0A]">{rev.author_name}</span>
                <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Purchase
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 13. Brand Introduction Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-[#E4E4E7] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600">
              Our Story
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0A0A0A]">
              Built To Raise The Standard Of Indian Sports Nutrition
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Dumboholic started with a simple frustration: too many supplements packed with hidden sugars, amino spiking, and unverified labels. We partnered with food scientists and NABL-accredited labs to craft clean, bioavailable formulas you can scan and verify down to the batch.
            </p>
            <div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A0A0A] text-white text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="bg-[#0A0A0A] min-h-[280px] relative">
            <img
              src="/images/hero-banner.jpg"
              alt="Dumboholic Lab Standard"
              className="w-full h-full object-cover opacity-85"
            />
          </div>
        </div>
      </section>

      {/* 14. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#0A0A0A] text-white p-8 sm:p-14 text-center space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-red-400">
            Dumboholic Insider Club
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl">
            Get Early Access & 10% Off Your First Tub
          </h2>
          <p className="text-neutral-400 text-sm max-w-lg mx-auto">
            Join 45,000+ lifters receiving evidence-based training guides, new flavor drops, and members-only stack discounts.
          </p>
          <NewsletterForm />
        </div>
      </section>

      {/* 15. Instagram / Social Community */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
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
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A0A0A] hover:text-red-600"
          >
            <Camera className="w-4 h-4" /> Follow Us
          </a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { src: "/images/whey-isolate.jpg", label: "Morning Isolate Shake" },
            { src: "/images/pre-workout/03-watermelon-shaker.jpg", label: "Dumbbell Charge Pump" },
            { src: "/images/creatine/02-lifestyle.jpg", label: "Daily 3g Strength Stack" },
            { src: "/images/vitamins.jpg", label: "Nighttime Recovery" },
          ].map((post) => (
            <Link
              key={post.label}
              href="/shop"
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#ECECEF] border border-[#E4E4E7]"
            >
              <img
                src={post.src}
                alt={post.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span className="text-white text-xs font-semibold">{post.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
