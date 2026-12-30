<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\TmdbService;

class MovieController extends Controller
{
    public function search(Request $request, TmdbService $tmdb)
    {
        $data = $request->validate([
            'query' => 'required|string|max:100'
        ]);

        return response()->json(
            $tmdb->search($data['query'])
        );
    }
    public function store(Request $request, TmdbService $tmdb)
    {
        $data = $request->validate([
            'tmdb_id' => 'required|integer'
        ]);

        return response()->json(
            $tmdb->import($data['tmdb_id']),
            201
        );
    }
}
