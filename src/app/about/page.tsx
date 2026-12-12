import Link from "next/link";
import { Award, FlaskConical, ShieldCheck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">About Dumboholic</p>
        <h1 className="font-display font-extrabold text-4xl text-[#0D1117]">
          Obsessed With Purity, Engineered For Performance
        </h1>
        <p className="text-neutral-600 leading-relaxed">
          Dumboholic was founded in Mumbai with one non-negotiable mission: give Indian athletes clinical-grade supplements with 100% transparent labels and third-party NABL lab verification on every single batch.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: FlaskConical, title: "Zero Amino Spiking", desc: "Verified nitrogen & amino profiles." },
          { icon: ShieldCheck, title: "FSSAI & ISO Certified", desc: "Manufactured in GMP-compliant facilities." },
          { icon: Users, title: "1.2L+ Customers", desc: "Trusted by lifters, runners & coaches." },
          { icon: Award, title: "Direct-to-Consumer", desc: "Fresh batches shipped straight to you." },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0D1117] text-amber-400 flex items-center justify-center">
              <item.icon className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base">{item.title}</h3>
            <p className="text-xs text-neutral-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#0D1117] text-white rounded-3xl p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="font-display font-extrabold text-2xl">Ready to upgrade your stack?</h2>
          <p className="text-sm text-neutral-400 mt-1">Explore our best-selling isolates and pre-workouts.</p>
        </div>
        <Link
          href="/shop"
          className="px-7 py-3.5 rounded-xl bg-amber-500 text-[#0D1117] font-bold text-sm shrink-0"
        >
          Shop Collection
        </Link>
      </div>
    </div>
  );
}
