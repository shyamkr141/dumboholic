"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function LoginPage() {
  const { setUser, refreshUser, showToast } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        setMessage(data.message);
        setLoading(false);
        return;
      }

      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      setUser(data.user);
      await refreshUser();
      showToast(`Welcome, ${data.user.name}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: demoEmail, password: demoPass }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      await refreshUser();
      showToast(`Signed in as ${data.user.name}`);
      router.push(data.user.role === "admin" ? "/admin" : "/account");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-[#E5E2DC] p-7 sm:p-9 space-y-6 shadow-sm">
        <div className="text-center space-y-1">
          <h1 className="font-display font-extrabold text-2xl text-[#0D1117]">
            {mode === "login"
              ? "Welcome Back"
              : mode === "signup"
              ? "Create Your Account"
              : "Reset Password"}
          </h1>
          <p className="text-xs text-neutral-500">
            Access your Dumboholic orders, wishlist & saved addresses.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === "login" ? "bg-[#0D1117] text-white" : "text-neutral-600"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === "signup" ? "bg-[#0D1117] text-white" : "text-neutral-600"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number (+91)"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
            />
          </div>

          {mode !== "forgot" && (
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E5E2DC] text-sm outline-none focus:border-amber-500"
              />
            </div>
          )}

          {mode === "login" && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
          {message && <p className="text-xs text-emerald-700 font-medium">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#0D1117] hover:bg-amber-600 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "signup"
              ? "Create Account"
              : "Send Reset Link"}
          </button>
        </form>

        <div className="pt-4 border-t border-[#F0EDE6] space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 text-center">
            Instant Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickDemoLogin("rohan@example.com", "Customer@123")}
              className="py-2 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] hover:border-[#0D1117] text-xs font-semibold text-[#0D1117]"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin("admin@dumboholic.in", "Admin@123")}
              className="py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 hover:border-amber-500 text-xs font-semibold text-amber-900 inline-flex items-center justify-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
