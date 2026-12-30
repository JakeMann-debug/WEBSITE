<?php

namespace App\Http\Controllers;

use App\Models\Movie;
use App\Models\Showtime;
use Illuminate\Http\Request;

class ShowtimeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    
    public function index(Request $request, Movie $movie)
    {
        return Showtime::with('cinema')
        ->where('movie_id', $movie->id)
        ->whereDate('starts_at', $request->query('data', today()->toDateString()))
        ->orderBy('starts_at')
        ->get();
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(Request $request)
    {
        
    }

    /**
     * Display the specified resource.
     */
    public function show(Showtime $showtime)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Showtime $showtime)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Showtime $showtime)
    {
        //
    }
}
