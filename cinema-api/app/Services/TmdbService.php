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
}