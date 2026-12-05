<?php

use Illuminate\Support\Facades\Route;

Route::get('/reset-password/{token}', function (string $token) {
    return response()->json([
        'message' => 'Password reset page.',
        'token' => $token,
    ]);
})->name('password.reset');

/*
|--------------------------------------------------------------------------
| SPA Catch-all
|--------------------------------------------------------------------------
|
| Anything that isn't /api/*, an existing static file (JS/CSS/images —
| Apache serves those directly before this route ever runs), or the
| reset-password route above falls through to the React app's index.html
| so client-side routing (react-router-dom) can take over.
|
| This MUST stay the last route in the file.
|
*/
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');
