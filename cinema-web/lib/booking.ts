// lib/booking.ts
// Shared helpers for the seat, checkout and confirmation pages.
// (New file. It does not change lib/movies.ts.)

import { PRICE, type Format } from "@/lib/movies";

export const PREMIUM_ROWS = ["G", "H"]; // back rows
export const PREMIUM_EXTRA = 2; // dollars on top of the normal price
export const BOOKING_FEE = 0.5; // dollars per ticket
export const MAX_SEATS = 8;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-12-21" -> "Mon, 21 Dec 2026"
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

export function parseFormat(raw: string | null): Format {
  return raw === "3D" ? "3D" : "2D";
}

// "A1,A2,C7" -> ["A1","A2","C7"]. Throws away anything that is not a real seat.
export function parseSeats(raw: string | null): string[] {
  if (!raw) return [];
  const valid = raw.split(",").filter((s) => /^[A-H](10|[1-9])$/.test(s));
  return Array.from(new Set(valid)).slice(0, MAX_SEATS);
}

export function seatPrice(format: Format, seat: string) {
  return PRICE[format] + (PREMIUM_ROWS.includes(seat[0]) ? PREMIUM_EXTRA : 0);
}

export function priceBreakdown(format: Format, seats: string[]) {
  const subtotal = seats.reduce((sum, s) => sum + seatPrice(format, s), 0);
  const fee = seats.length * BOOKING_FEE;
  return { subtotal, fee, total: subtotal + fee };
}

export const money = (n: number) => `$${n.toFixed(2)}`;
