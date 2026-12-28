<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('movies:sync')]
#[Description('Command description')]
class SyncMovies extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(\App\Services\TmdbService $tmdb)
{
    foreach ($tmdb->nowPlaying() as $item) {
        $d = $tmdb->details($item['id']);

        $trailer = collect($d['videos']['results'] ?? [])
            ->first(fn ($v) => $v['site'] === 'YouTube' && $v['type'] === 'Trailer');

        \App\Models\Movie::updateOrCreate(
            ['tmdb_id' => $d['id']],
            [
                'title'         => $d['title'],
                'overview'      => $d['overview'],
                'poster_path'   => $d['poster_path'],
                'backdrop_path' => $d['backdrop_path'],
                'release_date'  => $d['release_date'] ?: null,
                'runtime'       => $d['runtime'],
                'rating'        => $d['vote_average'],
                'genres'        => collect($d['genres'])->pluck('name')->all(),
                'trailer_key'   => $trailer['key'] ?? null,
            ]
        );

        $this->info("Synced: {$d['title']}");
    }
}
}
