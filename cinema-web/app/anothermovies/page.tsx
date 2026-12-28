"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Movie = {
  id: number;
  title: string;
  poster_url: string;
  rating: string;
  runtime: number;
  genres: string[];
};

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/get_movies.json", {
      headers: { Accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Could not load movies");
        return res.json();
      })
      .then((json) => {
        setMovies(json.data);
        setLastPage(json.last_page);
        setError("");
      })
      .catch((err) => setError(err.message));
  }, [page]);

  return (
    <main className="min-h-screen bg-[#0c0c0e] p-6 text-white">
      <h1 className="mb-6 text-2xl font-semibold">Movies</h1>
      {error && <p className="mb-4 text-red-400">{error}</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {movies.map((m) => (
          <Link key={m.id} href={`/movies/${m.id}`} className="rounded-xl border border-white/10 bg-[#141418] p-2 hover:border-orange-400/50">
            <img src={m.poster_url} alt={m.title} className="aspect-[2/3] w-full rounded-lg object-cover" />
            <h2 className="mt-2 truncate text-sm font-medium">{m.title}</h2>
            <p className="text-xs text-white/40">★ {m.rating} · {m.runtime} min</p>
            <p className="truncate text-xs text-orange-400">{m.genres.join(", ")}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-4 text-sm">
        <button onClick={() => setPage(page - 1)} disabled={page === 1} className="disabled:opacity-30">← Previous</button>
        <span>{page} / {lastPage}</span>
        <button onClick={() => setPage(page + 1)} disabled={page === lastPage} className="disabled:opacity-30">Next →</button>
      </div>
    </main>
  );
}