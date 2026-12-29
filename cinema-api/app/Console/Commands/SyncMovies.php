<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schedule;


//    DAILY UPDATE
// Schedule::command('movies:sync --pages =3')->daily();


#[Signature('movies:sync {id? : A TMDB movie ID} {--pagew=1}')]
#[Description('Command description')]
class SyncMovies extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(\App\Services\TmdbService $tmdb)
{
    $items = $this->argument('id') 
    ? [['id' => (int) $this->argument('id')]] 
    : collect(range(1, (int) $this->option('pages')))
    ->flatMap(fn ($page) => $tmdb->nowPlaying($page))
    ->all();
    foreach ($items as $item) {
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
