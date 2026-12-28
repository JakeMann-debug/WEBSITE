<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Movie;

class MovieController extends Controller
{
    public function index(Request $request)
    {
        $movies = Movie::query()
            ->when($request->search, fn ($q, $s) => $q->where('title', 'like', "%{$s}%"))
            ->when($request->genre, fn ($q, $g) => $q->whereJsonContains('genres', $g))
            ->orderByDesc('release_date')
            ->paginate(12);

        return response()->json($movies);
    }

    public function show(Movie $movie)
    {
        return response()->json($movie);
    }
}
