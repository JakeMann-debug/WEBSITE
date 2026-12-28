<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Movie extends Model
{
    protected $guarded = [];
    protected $casts = ['genres' => 'array', 'release_date' => 'date'];
    protected $appends = ['poster_url', 'backdrop_url', 'trailer_url'];

    public function getPosterUrlAttribute()
    {
        return $this->poster_path ? "https://image.tmdb.org/t/p/w500{$this->poster_path}" : null;
    }
    public function getBackdropUrlAttribute()
    {
        return $this->backdrop_path ? "https://image.tmdb.org/t/p/w1280{$this->backdrop_path}" : null;
    }
    public function getTrailerUrlAttribute()
    {
        return $this->trailer_key ? "https://www.youtube.com/embed/{$this->trailer_key}" : null;
    }
}