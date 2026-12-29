// lib/movieApi.ts
// The ONE place that gets movies.
// No setting  -> reads the fake file in /public
// With NEXT_PUBLIC_MOVIES_URL in .env.local -> reads the real API

import { useEffect, useState } from "react";
import type { Movie } from "@/lib/movies";

const API_URL = process.env.NEXT_PUBLIC_MOVIES_URL;

// The shape of ONE movie in the backend's JSON
type ApiMovie = {
  id: number;
  title: string;
  overview: string | null;
  poster_url: string;
  backdrop_url: string;
  release_date: string;
  runtime: number | null;
  rating: string;
  genres: string[];
  trailer_url: string | null;
};

// Translate the backend's names into the names our pages use
function toMovie(m: ApiMovie): Movie {
  const runtime = m.runtime ?? 0;
  return {
    id: m.id,
    slug: `movie-${m.id}`,
    title: m.title,
    synopsis: m.overview ?? "",
    poster: m.poster_url,
    backdrop: m.backdrop_url,
    genres: m.genres,
    score: Number(m.rating),
    duration: `${Math.floor(runtime / 60)}h ${runtime % 60}m`,
    release: new Date(m.release_date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
    status: new Date(m.release_date) > new Date() ? "soon" : "now",
    trailer: m.trailer_url ?? "",
    // The backend does not send these yet
    tagline: "",
    ageRating: "",
    language: "",
    subtitles: "",
    studio: "",
    director: "",
    cast: [],
  };
}

async function fetchMovies(): Promise<Movie[]> {
  const all: ApiMovie[] = [];
  let page = 1;
  let lastPage = 1;

  do {
    const url = API_URL ? `${API_URL}?page=${page}` : "/get_movies.json";
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("Could not load movies");
    const json = await res.json();
    all.push(...json.data);
    // The fake file only has page 1, so only the real API has more pages
    lastPage = API_URL ? json.last_page : 1;
    page++;
  } while (page <= lastPage);

  return all.map(toMovie);
}

// A "hook": any page can call this to get the movies
export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMovies()
      .then(setMovies)
      .catch(() => setError("Could not load movies. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  return { movies, loading, error };
}
