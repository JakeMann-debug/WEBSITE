"use client";

// app/admin/movies/page.tsx
// Admin: search a movie on TMDB, then add it to our database

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_ADMIN_API_URL;

// One movie from the search result
type Result = {
  id?: number;
  tmdb_id?: number;
  title: string;
  release_date?: string | null;
  poster_url?: string | null;
  poster_path?: string | null;
};

export default function AdminMoviesPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Result[]>([]);
  const [searching, setSearching] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  // Not logged in? Go to login
  useEffect(() => {
    if (!localStorage.getItem("auth_token")) router.replace("/login");
  }, [router]);

  // One helper for both requests: adds the token and checks errors
  async function callApi(path: string, options: RequestInit = {}) {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    });

    if (res.status === 401) {
      localStorage.removeItem("auth_token");
      router.replace("/login");
    }
    if (res.status === 403) router.replace("/");

    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `Server error ${res.status}`);
    return data;
  }

  // Search button
  async function handleSearch(e: FormEvent) {
    e.preventDefault(); // don't reload the page
    if (!query.trim()) return;

    setSearching(true);
    setMessage("");
    try {
      const data = await callApi(`/movies/search?query=${encodeURIComponent(query.trim())}`);
      const list: Result[] = Array.isArray(data) ? data : data?.results ?? data?.data ?? [];
      setMovies(list);
      if (list.length === 0) setMessage("No movies found.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Search failed");
    } finally {
      setSearching(false);
    }
  }

  // Add button
  async function handleAdd(tmdbId: number, title: string) {
    setAddingId(tmdbId);
    setMessage("");
    try {
      await callApi("/movies/store", {
        method: "POST",
        body: JSON.stringify({ tmdb_id: tmdbId }),
      });
      setAddedIds((ids) => [...ids, tmdbId]);
      setMessage(`"${title}" was added.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add the movie");
    } finally {
      setAddingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#0c0c0e] p-4 text-white sm:p-8">
      <Link href="/admin/dashboard" className="text-sm text-white/40 hover:text-white">
        ← Back to dashboard
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-semibold">Add movie</h1>

      <form onSubmit={handleSearch} className="flex max-w-xl gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Movie name, for example Dune"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-orange-400/60"
        />
        <button
          type="submit"
          disabled={searching}
          className="rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 px-5 text-sm font-semibold text-black disabled:opacity-60"
        >
          {searching ? "Searching..." : "Search"}
        </button>
      </form>

      {message && <p className="mt-4 text-sm text-orange-300">{message}</p>}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-6">
        {movies.map((m) => {
          const tmdbId = m.tmdb_id ?? m.id ?? 0;
          const poster =
            m.poster_url ?? (m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : null);
          const added = addedIds.includes(tmdbId);

          return (
            <div key={tmdbId} className="flex flex-col rounded-2xl border border-white/10 bg-[#141418] p-3">
              {poster ? (
                <img src={poster} alt={m.title} className="aspect-[2/3] w-full rounded-lg object-cover" />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center rounded-lg bg-white/5 text-xs text-white/30">
                  No poster
                </div>
              )}
              <p className="mt-2 truncate text-sm font-medium">{m.title}</p>
              <p className="text-xs text-white/40">{m.release_date?.slice(0, 4) || "—"}</p>
              <button
                type="button"
                onClick={() => handleAdd(tmdbId, m.title)}
                disabled={added || addingId !== null}
                className="mt-3 rounded-lg bg-gradient-to-b from-amber-400 to-orange-500 py-2 text-xs font-semibold text-black disabled:opacity-50"
              >
                {added ? "Added ✓" : addingId === tmdbId ? "Adding..." : "+ Add"}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}
