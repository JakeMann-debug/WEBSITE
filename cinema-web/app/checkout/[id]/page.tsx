"use client";

// app/checkout/[id]/page.tsx
// Checkout: seat hold timer, contact details, payment method, order summary.
// Opened from the seat page with:
//   /checkout/<movieId>?cinema=...&date=...&time=...&format=2D|3D&seats=A1,A2

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import PosterImage from "@/components/PosterImage";
import { getMovie, posterOf } from "@/lib/movies";
import {
  BOOKING_FEE,
  formatDate,
  money,
  parseFormat,
  parseSeats,
  priceBreakdown,
} from "@/lib/booking";

const HOLD_SECONDS = 10 * 60; // seats are held for 10 minutes

type Method = "khqr" | "card" | "cinema";

const METHODS: { id: Method; title: string; note: string }[] = [
  { id: "khqr", title: "KHQR", note: "Scan with your banking app" },
  { id: "card", title: "Credit / Debit card", note: "Visa, Mastercard" },
  { id: "cinema", title: "Pay at the cinema", note: "Collect and pay at the counter" },
];

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition focus:border-orange-400";

function makeCode() {
  return "MB" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function CheckoutContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();

  const movie = getMovie(Number(params.id));
  const cinema = search.get("cinema") ?? "";
  const date = search.get("date") ?? "";
  const time = search.get("time") ?? "";
  const format = parseFormat(search.get("format"));
  const seats = parseSeats(search.get("seats"));

  const [left, setLeft] = useState(HOLD_SECONDS);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<Method>("khqr");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);

  // Count down once per second
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  if (!movie || !cinema || !date || !time || seats.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 text-center text-white">
        <div className="mb-3 text-5xl">🎟️</div>
        <h1 className="text-2xl font-semibold">Nothing to check out</h1>
        <p className="mt-2 text-sm text-white/50">Please choose a showtime and seats first.</p>
        <Link
          href="/"
          className="mt-6 rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
        >
          Back to movies
        </Link>
      </div>
    );
  }

  const seatPageHref =
    `/booking/${movie.id}?cinema=${encodeURIComponent(cinema)}` +
    `&date=${date}&time=${encodeURIComponent(time)}&format=${format}`;

  if (left === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 text-center text-white">
        <div className="mb-3 text-5xl">⏰</div>
        <h1 className="text-2xl font-semibold">Your seats were released</h1>
        <p className="mt-2 text-sm text-white/50">
          You took longer than 10 minutes, so someone else can book them now.
        </p>
        <Link
          href={seatPageHref}
          className="mt-6 rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
        >
          Choose seats again
        </Link>
      </div>
    );
  }

  const { subtotal, fee, total } = priceBreakdown(format, seats);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Please enter a valid email.";
    if (phone.replace(/\D/g, "").length < 8) errs.phone = "Please enter a valid phone number.";
    if (!agree) errs.agree = "Please accept the terms to continue.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setProcessing(true);
    // Fake payment delay. The real payment provider goes here later.
    setTimeout(() => {
      const code = makeCode();
      router.push(
        `/confirmation/${code}?movie=${movie.id}&cinema=${encodeURIComponent(cinema)}` +
          `&date=${date}&time=${encodeURIComponent(time)}&format=${format}` +
          `&seats=${seats.join(",")}&method=${method}`
      );
    }, 1500);
  };

  return (
    <div className="relative min-h-screen bg-[#0c0c0e] text-white">
      <div className="pointer-events-none fixed -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-[140px]" />

      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#0c0c0e]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="text-lg font-semibold tracking-wide">
            MOVIEBOOK
          </Link>
          <Link
            href={seatPageHref}
            className="rounded-lg px-3 py-2 text-xs font-medium text-white/60 transition hover:text-white"
          >
            ← Change seats
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>
          <div
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold tabular-nums ${
              left <= 60
                ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
                : "border-orange-400/40 bg-orange-500/10 text-orange-300"
            }`}
          >
            Seats held for {mm}:{ss}
          </div>
        </div>

        <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* Contact details */}
            <section className="rounded-2xl border border-white/10 bg-[#141418] p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Your details</h2>
              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
                    Full name
                  </label>
                  <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className={inputCls} />
                  {errors.name && <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
                    Email
                  </label>
                  <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
                  {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
                    Phone
                  </label>
                  <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+855 12 345 678" className={inputCls} />
                  {errors.phone && <p className="mt-1.5 text-xs text-rose-400">{errors.phone}</p>}
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-2xl border border-white/10 bg-[#141418] p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Payment method</h2>
              <div className="mt-5 space-y-3" role="radiogroup" aria-label="Payment method">
                {METHODS.map((m) => {
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setMethod(m.id)}
                      className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition ${
                        active
                          ? "border-orange-400 bg-orange-500/10"
                          : "border-white/10 bg-white/5 hover:border-white/25"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          active ? "border-orange-400" : "border-white/30"
                        }`}
                      >
                        {active && <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">{m.title}</span>
                        <span className="block text-xs text-white/50">{m.note}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-white/40">
                Demo mode: no real payment is taken. Card and KHQR details will be handled by the
                payment provider&apos;s own page once we connect one.
              </p>
            </section>

            {/* Terms */}
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-orange-500"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="text-orange-400 hover:text-orange-300">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-orange-400 hover:text-orange-300">
                    Privacy Policy
                  </Link>
                </span>
              </label>
              {errors.agree && <p className="mt-1.5 text-xs text-rose-400">{errors.agree}</p>}
            </div>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-2xl border border-white/10 bg-[#141418] p-5 lg:sticky lg:top-24">
            <div className="flex gap-4">
              <div className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <PosterImage src={posterOf(movie)} alt={movie.title} sizes="80px" />
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold leading-snug">{movie.title}</h2>
                <p className="mt-1 text-xs text-white/50">
                  {movie.ageRating} · {movie.duration} · {format}
                </p>
                <p className="mt-2 text-xs text-white/60">{cinema}</p>
                <p className="text-xs text-white/60">
                  {formatDate(date)} · {time}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Seats</dt>
                <dd className="text-right font-medium">{seats.join(", ")}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/50">Tickets ({seats.length})</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/50">Booking fee ({money(BOOKING_FEE)} each)</dt>
                <dd>{money(fee)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-sm text-white/60">Total</span>
              <span className="text-2xl font-bold text-amber-400">{money(total)}</span>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="mt-5 w-full rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black shadow-[0_4px_20px_rgba(249,115,22,0.4)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
            >
              {processing ? "Processing..." : method === "cinema" ? "Reserve seats" : `Pay ${money(total)}`}
            </button>
          </aside>
        </form>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0c0c0e]" />}>
      <CheckoutContent />
    </Suspense>
  );
}
