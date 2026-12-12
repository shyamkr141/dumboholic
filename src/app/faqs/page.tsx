export default function FaqsPage() {
  const faqs = [
    {
      q: "Are Dumboholic supplements third-party lab tested?",
      a: "Yes. Every batch of Dumboholic whey protein, creatine, and pre-workout is tested at NABL-accredited laboratories for protein percentage, heavy metals, and microbial safety.",
    },
    {
      q: "How long does delivery take across India?",
      a: "Orders placed before 2 PM IST dispatch the same day. Metro cities receive deliveries in 24–48 hours; rest of India takes 3–5 business days.",
    },
    {
      q: "What payment methods are supported?",
      a: "We accept UPI (GPay, PhonePe, Paytm), Credit & Debit Cards, NetBanking via Razorpay, as well as Cash on Delivery (COD).",
    },
    {
      q: "How do I verify my product's authenticity?",
      a: "Because Dumboholic ships 100% direct-to-consumer from our climate-controlled warehouse—without third-party distributors—every tub is guaranteed authentic.",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Help Center</p>
        <h1 className="font-display font-extrabold text-3xl text-[#0D1117]">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-2">
            <h2 className="font-display font-bold text-base text-[#0D1117]">{f.q}</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
