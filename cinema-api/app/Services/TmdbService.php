<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;

class TmdbService
{
    private function client()
    {
        return Http::withToken(config('services.tmdb.token'))
            ->baseUrl(config('services.tmdb.base_url'))
            ->acceptJson()
            ->timeout(10);
    }

    public function nowPlaying(int $page = 1): array
    {
        return $this->client()
            ->get('movie/now_playing', ['page' => $page, 'language' => 'en-US'])
            ->throw()
            ->json('results');
    }

    public function details(int $id): array
    {
        return $this->client()
            ->get("movie/{$id}", ['append_to_response' => 'videos'])
            ->throw()
            ->json();
    }
    public function search(string $query):array{
        return $this->client()
        ->get('search/movie', ['query'=> $query])
        ->json('results');
    }
    public function import(int $id): \App\Models\Movie
    {
        $d = $this->details($id);

        $trailer = collect($d['videos']['results'] ?? [])
        ->first(fn ($v) => $v['site'] === 'YouTube' && $v['type'] === 'Trailer');

        return \App\Models\Movie::updateOrCreate(
            ['imdb_id' => $d['id']],
            [
                'title'         => $d['title'],
                'overview'      => $d['overview'],
                'poster_path'   => $d['poster_path'],
                'backdrop_path' => $d['backdrop_path'],
                'release_date'  => $d['release_date'] ?: null,
                'runtime'       => $d['runtime'],
                'rating'        => $d['vote_average'],
                'genres'        => collect($d['genres'])->pluck('name')->all(),
                'trailer_key'   => $trailer['key'] ?? null
            ]
        );
    }
}