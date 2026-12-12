import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0D1117] text-neutral-300 border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center">
              <span className="font-display font-black text-[#0D1117] text-lg">D</span>
            </div>
            <div>
              <p className="font-display font-extrabold text-white tracking-tight text-lg leading-none">
                DUMBOHOLIC
              </p>
              <p className="text-[10px] tracking-[0.2em] uppercase text-amber-400 font-semibold mt-0.5">
                Fuel Your Obsession
              </p>
            </div>
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Clinical-grade sports nutrition, ultra-pure whey isolates, and daily wellness essentials formulated for Indian athletes. Every batch NABL-lab verified.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            FSSAI Lic. No. 11524036000891
          </div>
        </div>

        {/* Shop Links */}
        <div>
          <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">
            Shop Categories
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/shop" className="hover:text-amber-400 transition-colors">All Supplements</Link></li>
            <li><Link href="/shop?category=whey-protein" className="hover:text-amber-400 transition-colors">Whey Protein Isolate</Link></li>
            <li><Link href="/shop?category=pre-workout" className="hover:text-amber-400 transition-colors">Pre-Workout & Energy</Link></li>
            <li><Link href="/shop?category=creatine-amino" className="hover:text-amber-400 transition-colors">Creatine & Amino</Link></li>
            <li><Link href="/shop?category=vitamins-wellness" className="hover:text-amber-400 transition-colors">Vitamins & Wellness</Link></li>
            <li><Link href="/shop?category=plant-protein" className="hover:text-amber-400 transition-colors">Plant Protein</Link></li>
          </ul>
        </div>

        {/* Customer Care & Policies */}
        <div>
          <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">
            Support & Policies
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/track-order" className="hover:text-amber-400 transition-colors">Track Your Order</Link></li>
            <li><Link href="/about" className="hover:text-amber-400 transition-colors">About Dumboholic</Link></li>
            <li><Link href="/faqs" className="hover:text-amber-400 transition-colors">FAQs</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-amber-400 transition-colors">Shipping Policy</Link></li>
            <li><Link href="/return-policy" className="hover:text-amber-400 transition-colors">Return & Refund Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-amber-400 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-amber-400 transition-colors">Terms & Conditions</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">
            Contact Us
          </h4>
          <ul className="space-y-3 text-sm text-neutral-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Plot 42, Lower Parel Industrial Estate, Mumbai, Maharashtra 400013</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>+91 98201 11223 (Mon–Sat, 9 AM – 7 PM)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>support@dumboholic.in</span>
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/contact"
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-amber-500 hover:text-[#0D1117] text-xs font-semibold text-white transition-colors"
            >
              Contact Support
            </Link>
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg border border-white/15 hover:border-amber-400 text-xs font-semibold text-neutral-300 transition-colors"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Dumboholic Nutrition Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded bg-white/5 text-neutral-300 font-mono">UPI</span>
            <span className="px-2.5 py-1 rounded bg-white/5 text-neutral-300 font-mono">Razorpay</span>
            <span className="px-2.5 py-1 rounded bg-white/5 text-neutral-300 font-mono">Visa / Mastercard</span>
            <span className="px-2.5 py-1 rounded bg-white/5 text-neutral-300 font-mono">NetBanking</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
