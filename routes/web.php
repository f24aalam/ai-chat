<?php

use App\Http\Controllers\ChatController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('dashboard', [DashboardController::class, 'post'])->name('dashboard.post');

    Route::get('chat/{thread}', [ChatController::class, 'index'])->name('chat');
    Route::post('chat/{thread}', [ChatController::class, 'post'])->name('chat.post');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
