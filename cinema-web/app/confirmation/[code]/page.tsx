"use client";

// app/confirmation/[code]/page.tsx
// The e-ticket shown after paying.
//   /confirmation/<code>?movie=1&cinema=...&date=...&time=...&format=2D&seats=A1,A2&method=khqr

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import PosterImage from "@/components/PosterImage";
import { getMovie, posterOf } from "@/lib/movies";
import { formatDate, money, parseFormat, parseSeats, priceBreakdown } from "@/lib/booking";

const METHOD_LABEL: Record<string, string> = {
  khqr: "KHQR",
  card: "Credit / Debit card",
  cinema: "Pay at the cinema",
};

function ConfirmationContent() {
  const params = useParams<{ code: string }>();
  const search = useSearchParams();

  const movie = getMovie(Number(search.get("movie")));
  const cinema = search.get("cinema") ?? "";
  const date = search.get("date") ?? "";
  const time = search.get("time") ?? "";
  const format = parseFormat(search.get("format"));
  const seats = parseSeats(search.get("seats"));
  const method = search.get("method") ?? "";

  if (!movie || !cinema || !date || !time || seats.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 text-center text-white">
        <div className="mb-3 text-5xl">🎟️</div>
        <h1 className="text-2xl font-semibold">Ticket not found</h1>
        <p className="mt-2 text-sm text-white/50">We couldn&apos;t find this booking.</p>
        <Link
          href="/"
          className="mt-6 rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
        >
          Back to movies
        </Link>
      </div>
    );
  }

  const { total } = priceBreakdown(format, seats);
  const payAtCinema = method === "cinema";

  return (
    <div className="relative min-h-screen bg-[#0c0c0e] px-4 py-10 text-white">
      <div className="pointer-events-none fixed -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-[140px]" />

      <main className="relative z-10 mx-auto max-w-lg">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-orange-500 text-3xl text-black shadow-[0_0_30px_rgba(249,115,22,0.5)]">
            ✓
          </div>
          <h1 className="mt-5 text-3xl font-bold">
            {payAtCinema ? "Seats reserved!" : "Booking confirmed!"}
          </h1>
          <p className="mt-2 text-sm text-white/50">
            {payAtCinema
              ? "Show this ticket at the counter and pay before the movie starts."
              : "Show this ticket at the cinema entrance."}
          </p>
        </div>

        {/* Ticket */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#141418]">
          <div className="flex gap-4 p-5">
            <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-lg border border-white/10">
              <PosterImage src={posterOf(movie)} alt={movie.title} sizes="96px" priority />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold leading-snug">{movie.title}</h2>
              <p className="mt-1 text-xs text-white/50">
                {movie.ageRating} · {movie.duration} · {format}
              </p>
              <p className="mt-3 text-sm text-white/70">{cinema}</p>
              <p className="text-sm text-white/70">
                {formatDate(date)} · {time}
              </p>
            </div>
          </div>

          {/* Tear line */}
          <div className="relative border-t border-dashed border-white/20">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#0c0c0e]" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#0c0c0e]" />
          </div>

          <div className="p-5">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-white/40">Seats</dt>
                <dd className="mt-1 font-semibold">{seats.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-white/40">
                  {payAtCinema ? "To pay" : "Paid"}
                </dt>
                <dd className="mt-1 font-semibold text-amber-400">{money(total)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-white/40">Payment</dt>
                <dd className="mt-1">{METHOD_LABEL[method] ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-white/40">Tickets</dt>
                <dd className="mt-1">{seats.length}</dd>
              </div>
            </dl>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/5 py-4 text-center">
              <div className="text-xs uppercase tracking-[0.3em] text-white/40">Booking code</div>
              <div className="mt-1 text-3xl font-bold tracking-[0.2em] text-orange-400">
                {params.code}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-white/40">
          Demo ticket. Real bookings will be saved in the database, and this code will become a QR.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-white/80 transition hover:border-orange-400/50 hover:text-orange-300"
          >
            Print ticket
          </button>
          <Link
            href="/"
            className="rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
          >
            Back to movies
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0c0c0e]" />}>
      <ConfirmationContent />
    </Suspense>
  );
}
