"use client";

// app/admin/dashboard/page.tsx
// Admin dashboard (UI only, mock data)



//JAM ADD  CHECK PERMISSION PHG SML 





import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/* ---------- Mock data (later this comes from Laravel) ---------- */

const NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "📊" },
  { label: "Movies", href: "/admin/movies", icon: "🎬" },
  { label: "Showtimes", href: "/admin/showtimes", icon: "🕒" },
  { label: "Seats", href: "/admin/seats", icon: "💺" },
  { label: "Bookings", href: "/admin/bookings", icon: "🎟️" },
];

const STATS = [
  { label: "Today's bookings", value: "48", icon: "🎟️" },
  { label: "Today's revenue", value: "$312", icon: "💵" },
  { label: "Movies showing", value: "8", icon: "🎬" },
  { label: "Seats sold", value: "126", icon: "💺" },
];

type Status = "Paid" | "Pending" | "Cancelled";

const BOOKINGS: {
  code: string;
  customer: string;
  movie: string;
  time: string;
  seats: string;
  total: number;
  status: Status;
}[] = [
  { code: "MB-1048", customer: "Dara", movie: "Someone Special", time: "10:30 AM", seats: "C4, C5", total: 10, status: "Paid" },
  { code: "MB-1047", customer: "Sreyna", movie: "Cold Ledger", time: "04:00 PM", seats: "F1", total: 7, status: "Pending" },
  { code: "MB-1046", customer: "Vuthy", movie: "Paper Skies", time: "01:00 PM", seats: "B2, B3, B4", total: 15, status: "Paid" },
  { code: "MB-1045", customer: "Lina", movie: "Lanterns of Kampot", time: "05:00 PM", seats: "D7", total: 5, status: "Cancelled" },
];

const SHOWTIMES = [
  { movie: "Someone Special", time: "10:30 AM", sold: 45, capacity: 120 },
  { movie: "Paper Skies", time: "01:00 PM", sold: 88, capacity: 100 },
  { movie: "Cold Ledger", time: "04:00 PM", sold: 30, capacity: 120 },
  { movie: "Lanterns of Kampot", time: "05:00 PM", sold: 64, capacity: 80 },
];

const STATUS_STYLE: Record<Status, string> = {
  Paid: "bg-emerald-400/10 text-emerald-300",
  Pending: "bg-amber-400/10 text-amber-300",
  Cancelled: "bg-red-400/10 text-red-300",
};

const CARD = "rounded-2xl border border-white/10 bg-[#141418] p-5";

/* ---------- Page ---------- */

export default function AdminDashboard() {

  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminData, setAdminData] = useState(null);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Check admin authentication start 😍😍😍😍
  useEffect(() => {
    async function checkAdmin(){
      // get dat token ahhh🥵🥵
      const token = localStorage.getItem("auth_token");

      // NO TOKEN???? GET OUT!!👺👺👺
      if(!token){
        router.replace("/login");
        return;
      }
      try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_ADMIN_API_URL}/dashboard`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
              }
            }
        );

        // NOT LOGGED in 
        if (response.status === 401) 
        {
          localStorage.removeItem("auth_token");
          router.replace("/login");
          return ;
        }

        // LOGGED IN but not admin
        if(response.status === 403)
        {
          router.replace("/");
          return;
        }

        // OTHER THING?? ADD more if in the future 😩😩
        if(!response.ok){
          throw new Error(`Server answered with error ${response.status}`);
        }

        const data = await response.json();
        setAdminData(data);
        
      }catch(error)
      {
        console.error(error);
        setError(error instanceof Error ? error.message : "Something went wrong");
      }finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, [router]);
// Check ADMIN ENDED 😭😭😭😭😭😭😭


  // Keep only bookings whose code or customer matches the search text
  const q = search.trim().toLowerCase();
  const filtered = BOOKINGS.filter(
    (b) => b.code.toLowerCase().includes(q) || b.customer.toLowerCase().includes(q)
  );

  // Still asking Laravel, or being sent to another page
  if (loading || (!adminData && !error)) {
    return <p className="min-h-screen bg-[#0c0c0e] p-6 text-white">Checking permission...</p>;
  }

  // The request failed: show why
  if (!adminData) {
    return (
      <p className="min-h-screen bg-[#0c0c0e] p-6 text-red-400">
        Unable to load admin dashboard: {error}
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-white">
      {/* Dark layer behind the menu on phones */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 border-r border-white/5 bg-[#101013] p-5 transition-transform lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <p className="mb-8 text-lg font-semibold tracking-wide">
          MOVIEBOOK <span className="text-xs text-orange-400">ADMIN</span>
        </p>
        <nav className="space-y-1.5">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                item.label === "Dashboard"
                  ? "bg-gradient-to-r from-amber-400 to-orange-500 text-black"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-8 block px-4 text-sm text-white/40 hover:text-white">
          ← Back to website
        </Link>
      </aside>

      {/* Main content */}
      <main className="space-y-6 p-4 sm:p-6 lg:ml-60">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-white/10 px-3 py-2 lg:hidden"
            >
              ☰
            </button>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/admin/movies"
              className="rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-4 py-2 text-xs font-semibold text-black"
            >
              + Add movie
            </Link>
            <Link href="/admin/showtimes" className="rounded-lg border border-white/10 px-4 py-2 text-xs">
              + Add showtime
            </Link>
          </div>
        </header>

        {/* Stat cards */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className={CARD}>
              <span className="text-2xl">{s.icon}</span>
              <p className="mt-3 text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Recent bookings */}
          <section className={CARD}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Recent bookings</h2>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code or customer"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs outline-none focus:border-orange-400/60"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="text-xs text-white/40">
                  <tr>
                    {["Code", "Customer", "Movie", "Time", "Seats", "Total", "Status"].map((h) => (
                      <th key={h} className="px-3 py-2 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b.code} className="border-t border-white/5">
                      <td className="px-3 py-3 font-medium text-orange-300">{b.code}</td>
                      <td className="px-3 py-3">{b.customer}</td>
                      <td className="px-3 py-3">{b.movie}</td>
                      <td className="px-3 py-3 text-white/60">{b.time}</td>
                      <td className="px-3 py-3 text-white/60">{b.seats}</td>
                      <td className="px-3 py-3">${b.total}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${STATUS_STYLE[b.status]}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <p className="p-6 text-center text-sm text-white/40">No bookings found.</p>
              )}
            </div>
          </section>

          {/* Today's showtimes */}
          <section className={CARD}>
            <h2 className="mb-4 text-lg font-semibold">Today&apos;s showtimes</h2>
            <ul className="space-y-4">
              {SHOWTIMES.map((s) => {
                const percent = Math.round((s.sold / s.capacity) * 100);
                return (
                  <li key={`${s.movie}-${s.time}`}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate">{s.movie}</span>
                      <span className="shrink-0 text-white/40">{s.time}</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-white/40">
                      {s.sold} / {s.capacity} seats ({percent}%)
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
