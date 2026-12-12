export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6">
      <h1 className="font-display font-extrabold text-3xl text-[#0A0A0A]">Terms & Conditions</h1>
      <div className="bg-white rounded-2xl border border-[#E4E4E7] p-6 sm:p-8 space-y-4 text-sm text-neutral-600 leading-relaxed">
        <p>
          By accessing and placing an order on Dumboholic, you agree to be bound by these Terms & Conditions.
        </p>
        <h2 className="font-display font-bold text-base text-[#0A0A0A]">1. Product Usage</h2>
        <p>
          All nutritional supplements sold on Dumboholic are intended for healthy adults aged 18+. Consult a physician prior to use if you have any pre-existing medical condition.
        </p>
        <h2 className="font-display font-bold text-base text-[#0A0A0A]">2. Pricing & Orders</h2>
        <p>
          All prices are listed in Indian Rupees (INR) inclusive of GST. We reserve the right to cancel orders in case of pricing errors or stock unavailability.
        </p>
      </div>
    </div>
  );
}
