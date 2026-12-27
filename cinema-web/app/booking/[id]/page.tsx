"use client";

// app/booking/[id]/page.tsx
// Seat selection. Opened from the movie details page with:
//   /booking/<movieId>?cinema=...&date=YYYY-MM-DD&time=...&format=2D|3D

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import PosterImage from "@/components/PosterImage";
import { PRICE, getMovie, posterOf, type Format } from "@/lib/movies";

/* ------------------------------------------------------------------ */
/* Cinema hall layout                                                  */
/* ------------------------------------------------------------------ */

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const COLS = 10;
const AISLE_AFTER = 5; // walkway between seat 5 and 6
const PREMIUM_ROWS = ["G", "H"]; // back rows cost a little more
const PREMIUM_EXTRA = 2; // dollars
const MAX_SEATS = 8;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

/* ------------------------------------------------------------------ */
/* Fake "already booked" seats (until we have a backend)               */
/* The same showtime always gives the same taken seats.                */
/* ------------------------------------------------------------------ */

function seedFrom(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTakenSeats(key: string) {
  const rand = mulberry32(seedFrom(key));
  const taken = new Set<string>();
  for (const row of ROWS) {
    for (let col = 1; col <= COLS; col++) {
      if (rand() < 0.28) taken.add(`${row}${col}`);
    }
  }
  return taken;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function BookingContent() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();

  const movie = getMovie(Number(params.id));
  const cinema = search.get("cinema") ?? "";
  const date = search.get("date") ?? "";
  const time = search.get("time") ?? "";
  const format: Format = search.get("format") === "3D" ? "3D" : "2D";

  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const taken = useMemo(
    () => buildTakenSeats(`${params.id}|${cinema}|${date}|${time}|${format}`),
    [params.id, cinema, date, time, format]
  );

  if (!movie || !cinema || !date || !time) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 text-center text-white">
        <div className="mb-3 text-5xl">🎟️</div>
        <h1 className="text-2xl font-semibold">Showtime not found</h1>
        <p className="mt-2 text-sm text-white/50">
          Please pick a movie and a showtime first.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
        >
          Back to movies
        </Link>
      </div>
    );
  }

  const priceOf = (seat: string) =>
    PRICE[format] + (PREMIUM_ROWS.includes(seat[0]) ? PREMIUM_EXTRA : 0);

  const sorted = [...selected].sort(
    (a, b) => a[0].localeCompare(b[0]) || Number(a.slice(1)) - Number(b.slice(1))
  );
  const total = sorted.reduce((sum, seat) => sum + priceOf(seat), 0);

  const toggle = (seat: string) => {
    if (taken.has(seat)) return;
    if (selected.includes(seat)) {
      setSelected(selected.filter((s) => s !== seat));
      setNotice("");
      return;
    }
    if (selected.length >= MAX_SEATS) {
      setNotice(`You can book up to ${MAX_SEATS} seats at a time.`);
      return;
    }
    setSelected([...selected, seat]);
    setNotice("");
  };

  const checkoutHref =
    `/checkout/${movie.id}?cinema=${encodeURIComponent(cinema)}` +
    `&date=${date}&time=${encodeURIComponent(time)}&format=${format}` +
    `&seats=${sorted.join(",")}`;

  return (
    <div className="relative min-h-screen bg-[#0c0c0e] text-white">
      <div className="pointer-events-none fixed -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-[140px]" />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#0c0c0e]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="text-lg font-semibold tracking-wide">
            MOVIEBOOK
          </Link>
          <Link
            href={`/movies/${movie.id}`}
            className="rounded-lg px-3 py-2 text-xs font-medium text-white/60 transition hover:text-white"
          >
            ← Back to {movie.title}
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Choose your seats</h1>
        <p className="mt-1 text-sm text-white/50">
          {movie.title} · {cinema} · {formatDate(date)} · {time} · {format}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Seat map */}
          <section className="rounded-2xl border border-white/10 bg-[#141418] p-5 sm:p-8">
            {/* Screen */}
            <div className="mx-auto mb-10 w-3/4 max-w-md text-center">
              <div className="h-1.5 rounded-full bg-gradient-to-r from-transparent via-orange-400 to-transparent shadow-[0_10px_40px_rgba(249,115,22,0.7)]" />
              <span className="mt-3 inline-block text-[10px] uppercase tracking-[0.4em] text-white/30">
                Screen
              </span>
            </div>

            {/* Rows (scrolls sideways on small phones) */}
            <div className="overflow-x-auto pb-2">
              <div className="mx-auto flex w-max flex-col gap-2">
                {ROWS.map((row) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-5 text-center text-xs font-medium text-white/30">{row}</span>
                    {Array.from({ length: COLS }, (_, i) => i + 1).map((col) => {
                      const seat = `${row}${col}`;
                      const isTaken = taken.has(seat);
                      const isSelected = selected.includes(seat);
                      const isPremium = PREMIUM_ROWS.includes(row);

                      let style =
                        "border-white/20 bg-white/5 text-white/60 hover:border-orange-400 hover:bg-orange-500/20";
                      if (isPremium)
                        style =
                          "border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/25";
                      if (isSelected)
                        style =
                          "border-transparent bg-gradient-to-b from-amber-400 to-orange-500 font-bold text-black shadow-[0_0_14px_rgba(249,115,22,0.6)]";
                      if (isTaken)
                        style = "cursor-not-allowed border-white/5 bg-white/10 text-white/20";

                      return (
                        <button
                          key={seat}
                          type="button"
                          disabled={isTaken}
                          onClick={() => toggle(seat)}
                          aria-label={`Seat ${seat}${isTaken ? ", already booked" : ""}`}
                          aria-pressed={isSelected}
                          className={`h-8 w-8 rounded-t-lg rounded-b-sm border text-[10px] transition sm:h-9 sm:w-9 ${style} ${
                            col === AISLE_AFTER ? "mr-4" : ""
                          }`}
                        >
                          {isTaken ? "×" : col}
                        </button>
                      );
                    })}
                    <span className="w-5 text-center text-xs font-medium text-white/30">{row}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-white/60">
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-t-md rounded-b-sm border border-white/20 bg-white/5" />
                Standard · ${PRICE[format]}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-t-md rounded-b-sm border border-amber-400/40 bg-amber-400/10" />
                Premium · ${PRICE[format] + PREMIUM_EXTRA}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-t-md rounded-b-sm bg-gradient-to-b from-amber-400 to-orange-500" />
                Selected
              </span>
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-t-md rounded-b-sm border border-white/5 bg-white/10" />
                Taken
              </span>
            </div>
          </section>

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

            <div className="mt-5 border-t border-white/10 pt-5">
              <h3 className="text-sm font-semibold text-white/80">Your seats</h3>
              {sorted.length === 0 ? (
                <p className="mt-2 text-sm text-white/40">Tap a seat to select it.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {sorted.map((seat) => (
                    <li key={seat} className="flex justify-between text-white/70">
                      <span>
                        Seat {seat}
                        {PREMIUM_ROWS.includes(seat[0]) && (
                          <span className="ml-2 text-[10px] text-amber-300">Premium</span>
                        )}
                      </span>
                      <span>${priceOf(seat)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {notice && <p className="mt-3 text-xs text-orange-300">{notice}</p>}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-sm text-white/60">Total</span>
              <span className="text-2xl font-bold text-amber-400">${total}</span>
            </div>

            {sorted.length === 0 ? (
              <button
                type="button"
                disabled
                className="mt-5 w-full cursor-not-allowed rounded-lg bg-white/10 px-6 py-3 text-sm font-semibold text-white/30"
              >
                Select seats to continue
              </button>
            ) : (
              <Link
                href={checkoutHref}
                className="mt-5 block w-full rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-6 py-3 text-center text-sm font-semibold text-black shadow-[0_4px_20px_rgba(249,115,22,0.4)] transition hover:brightness-110"
              >
                Continue · {sorted.length} {sorted.length === 1 ? "seat" : "seats"}
              </Link>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

// useSearchParams() must sit inside <Suspense> in the App Router.
export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0c0c0e]" />}>
      <BookingContent />
    </Suspense>
  );
}
