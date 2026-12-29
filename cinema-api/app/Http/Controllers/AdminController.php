<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\TmdbService;

class AdminController extends Controller
{
    public function search(Request $request, TmdbService $tmdb){
        $data = $request->validate(['query' => 'required|string|max:100']);
        return $tmdb->search($data['query']);
    }
}
