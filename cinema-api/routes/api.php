<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\Admin\MovieController as AdminMovieController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Models\User;
use App\Http\Controllers\Api\MovieController;
use App\Http\Controllers\ShowtimeController;


// Login and Register route start
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
// Who am I? (admin and user)
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
// Login/Register end here


// Movie API route
Route::get('/movies', [MovieController::class, 'index']);
Route::get('/movies/{movie}', [MovieController::class, 'show']);
Route::get('/movies/{movie}/showtimes', [ShowtimeController::class, 'index']);


// Admin Route begin here
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', function () {
        return response()->json(['message' => 'Welcome Admin']);
    });

    Route::get('/movies/search', [AdminMovieController::class, 'search']);
    Route::post('/movies/store', [AdminMovieController::class, 'store']);

    Route::get('/users', function () {
        return User::all();
    });
});
// Admin Route End here


// route for both access
Route::middleware(['auth:sanctum', 'role:admin,user'])->group(function () {
    Route::get('/booking', function () {
        return response()->json(['message' => 'jong ban ey']);
    });
});