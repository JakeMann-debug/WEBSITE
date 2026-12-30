<?php

namespace Database\Seeders;

use App\Models\Cinema;
use App\Models\Movie;
use App\Models\Showtime;
use Illuminate\Database\Seeder;

class ShowtimeSeeder extends Seeder
{
    public function run(): void
    {
        $cinemas = collect(['Nitehawk Cinema', 'Riverside Cinema', 'Central Mall Cinema'])
            ->map(fn ($name) => Cinema::firstOrCreate(['name' => $name]));

        $movies = Movie::orderByDesc('release_date')->take(6)->get();

        foreach ($movies as $movie) {
            foreach ($cinemas as $cinema) {
                foreach (['10:30', '14:00', '19:30'] as $time) {
                    Showtime::firstOrCreate(
                        [
                            'movie_id'  => $movie->id,
                            'cinema_id' => $cinema->id,
                            'starts_at' => today()->setTimeFromTimeString($time),
                        ],
                        ['format' => '2D', 'price' => 4.00]
                    );
                }
            }
        }
    }
}