<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use App\Models\Lead;

// API-only backend: all UI & admin dashboard views live in the React frontend.
Route::get('/', function () {
    return response()->json([
        'service' => 'YCDC API',
        'status' => 'ok',
    ]);
});

// Private lead attachments (patient photos / CVs), only reachable through the
// short-lived signed links handed out by the authenticated leads API
Route::get('/uploads/leads/{file}', function (string $file) {
    $path = Lead::PHOTO_DIR . '/' . $file;
    abort_unless(Storage::disk('local')->exists($path), 404);

    return response()->file(Storage::disk('local')->path($path), [
        'X-Content-Type-Options' => 'nosniff',
        'Cache-Control' => 'private, no-store',
    ]);
})->where('file', '[A-Za-z0-9._-]+')->middleware('signed:relative')->name('leads.photo');
