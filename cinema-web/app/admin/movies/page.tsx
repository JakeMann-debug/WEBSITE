"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

type TmdbMovie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date?: string;
  vote_average: number;
  added: boolean;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function AdminMoviesPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState<number[]>([]);
  const [error, setError] = useState("");

  // fetch() with the login token; sends non-admins away
  const adminFetch = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        router.replace("/login");
        throw new Error("Please sign in");
      }

      const res = await fetch(`${API}/admin${path}`, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("auth_token");
        router.replace("/login");
      }
      if (res.status === 403) router.replace("/");
      if (!res.ok) throw new Error(`Request failed (${res.status})`);

      return res.json();
    },
    [router]
  );

  useEffect(() => {
    let ignore = false; // drop the answer of an older search

    adminFetch(`/movies/search?query=${encodeURIComponent(searched)}`)
      .then((data: TmdbMovie[]) => {
        if (!ignore) setMovies(data);
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [searched, adminFetch]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const next = query.trim();
    if (next === searched) return;
    setLoading(true);
    setError("");
    setMovies([]);
    setSearched(next);
  }

  async function addMovie(id: number) {
    setAdding((ids) => [...ids, id]);
    setError("");
    try {
      await adminFetch("/movies", {
        method: "POST",
        body: JSON.stringify({ tmdb_id: id }),
      });
      setMovies((list) => list.map((m) => (m.id === id ? { ...m, added: true } : m)));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding((ids) => ids.filter((x) => x !== id));
    }
  }

  return (
    <main className="min-h-screen bg-[#0c0c0e] p-4 text-white sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link href="/admin/dashboard" className="text-sm text-white/40 hover:text-white">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-semibold">Add movies</h1>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={100}
            placeholder="Search TMDB by title (leave empty for now playing)"
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm outline-none focus:border-orange-400/60"
          />
          <button className="rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-5 text-sm font-semibold text-black">
            Search
          </button>
        </form>

        <h2 className="text-sm text-white/50">
          {searched ? `Results for “${searched}”` : "Now playing"}
        </h2>

        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        {loading && <p className="text-sm text-white/50">Loading…</p>}
        {!loading && !error && movies.length === 0 && (
          <p className="text-sm text-white/50">No movies found.</p>
        )}

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {movies.map((m) => (
            <li key={m.id} className="flex flex-col rounded-xl border border-white/10 bg-[#141418] p-3">
              <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-white/5">
                {m.poster_path && (
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${m.poster_path}`}
                    alt={m.title}
                    fill
                    sizes="(min-width: 1024px) 20vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>
              <p className="mt-3 text-sm font-medium">{m.title}</p>
              <p className="mb-3 text-xs text-white/40">
                {m.release_date?.slice(0, 4) || "No date"} · ★ {m.vote_average.toFixed(1)}
              </p>
              <button
                type="button"
                onClick={() => addMovie(m.id)}
                disabled={m.added || adding.includes(m.id)}
                className="mt-auto rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 py-2 text-xs font-semibold text-black disabled:bg-none disabled:bg-white/10 disabled:text-white/50"
              >
                {m.added ? "Added ✓" : adding.includes(m.id) ? "Adding…" : "Add"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
