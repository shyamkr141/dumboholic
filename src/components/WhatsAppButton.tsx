"use client";

import React from "react";

export function WhatsAppButton() {
  const phone = "917838355829";
  const text = encodeURIComponent(
    "Hi Dumboholic Nutrition! I have a question about your supplements."
  );
  const href = `https://wa.me/${phone}?text=${text}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 group flex items-center gap-2.5"
    >
      <span className="hidden md:inline-block px-3 py-1.5 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold shadow-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none">
        Chat on WhatsApp
      </span>
      <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl shadow-black/25 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7 fill-current" aria-hidden="true">
          <path d="M16.004 2.667C8.64 2.667 2.67 8.636 2.67 16c0 2.353.615 4.65 1.783 6.673L2.667 29.333l6.817-1.755A13.28 13.28 0 0 0 16.004 29.333C23.367 29.333 29.337 23.364 29.337 16c0-7.364-5.97-13.333-13.333-13.333zm0 24.39a11.03 11.03 0 0 1-5.622-1.54l-.403-.24-4.044 1.041 1.078-3.943-.263-.417A11.01 11.01 0 0 1 4.94 16c0-6.1 4.963-11.063 11.064-11.063 6.1 0 11.062 4.963 11.062 11.063 0 6.1-4.962 11.057-11.062 11.057zm6.067-8.283c-.332-.166-1.966-.97-2.27-1.08-.305-.11-.526-.166-.748.166-.222.333-.859 1.08-1.053 1.302-.194.222-.388.25-.72.083-.333-.166-1.404-.518-2.675-1.652-.99-.883-1.658-1.974-1.852-2.306-.194-.333-.02-.513.146-.678.15-.15.332-.388.499-.582.166-.194.221-.333.332-.554.111-.222.056-.416-.027-.582-.084-.166-.748-1.802-1.026-2.467-.27-.65-.544-.562-.748-.572l-.637-.011c-.222 0-.582.083-.887.416-.305.333-1.164 1.137-1.164 2.773 0 1.635 1.192 3.215 1.358 3.437.166.222 2.345 3.581 5.68 5.021.794.343 1.413.548 1.896.701.797.253 1.522.217 2.095.132.639-.096 1.966-.804 2.243-1.58.277-.776.277-1.441.194-1.58-.083-.138-.305-.222-.637-.388z" />
        </svg>
      </span>
    </a>
  );
}
