"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, subject, message }),
    });
    const data = await res.json();
    if (res.ok) {
      setSent(data.message);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Get In Touch</p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0D1117]">
          Contact Dumboholic Support
        </h1>
        <p className="text-sm text-neutral-600">
          Questions about supplement stacking, bulk gym orders, or delivery? We reply within 24 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: "Headquarters", val: "Plot 42, Lower Parel, Mumbai 400013" },
            { icon: Phone, title: "Phone", val: "+91 98201 11223" },
            { icon: Mail, title: "Email", val: "support@dumboholic.in" },
          ].map((c) => (
            <div key={c.title} className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex items-start gap-3">
              <c.icon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-[#0D1117]">{c.title}</p>
                <p className="text-xs text-neutral-600 mt-0.5">{c.val}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-2 bg-white rounded-2xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
          </div>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full h-11 px-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
          />
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="w-full p-3.5 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
          />
          {sent && (
            <p className="text-xs text-emerald-700 font-semibold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {sent}
            </p>
          )}
          <button
            type="submit"
            className="px-7 py-3 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white font-bold text-sm transition-colors"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
