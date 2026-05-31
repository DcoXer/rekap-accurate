<?php

use App\Http\Controllers\CategoryPageController;
use App\Http\Controllers\HistoryPageController;
use App\Http\Controllers\RekapController;
use App\Http\Controllers\SoController;
use App\Http\Controllers\SummaryPageController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\UploadPageController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('rekap')
        : redirect()->route('login');
})->name('home');

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', fn () => redirect()->route('rekap'))->name('dashboard');
    });

Route::middleware(['auth'])->group(function () {
    Route::get('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');

    Route::get('/categories', [CategoryPageController::class, 'index'])->name('categories');
    Route::post('/categories', [CategoryPageController::class, 'store'])->name('categories.store');
    Route::delete('/categories/{category}', [CategoryPageController::class, 'destroy'])->name('categories.destroy');

    Route::get('/rekap', [RekapController::class, 'index'])->name('rekap');
    Route::get('/rekap/export/excel', [RekapController::class, 'exportExcel'])->name('rekap.export.excel');
    Route::get('/upload', [UploadPageController::class, 'create'])->name('upload.create');
    Route::post('/upload', [UploadPageController::class, 'store'])->name('upload.store');
    Route::get('/summary/{upload}', [SummaryPageController::class, 'show'])->name('summary.show');
    Route::get('/summary/{upload}/export/excel', [SummaryPageController::class, 'exportExcel'])->name('summary.export.excel');
    Route::get('/summary/{upload}/export/pdf', [SummaryPageController::class, 'exportPdf'])->name('summary.export.pdf');
    Route::get('/history', [HistoryPageController::class, 'index'])->name('history');
    Route::delete('/history/{upload}', [HistoryPageController::class, 'destroy'])->name('history.destroy');

    Route::get('/so', [SoController::class, 'create'])->name('so.create');
    Route::post('/so', [SoController::class, 'store'])->name('so.store');
    Route::get('/so/history', [SoController::class, 'history'])->name('so.history');
    Route::delete('/so/{soUpload}', [SoController::class, 'destroy'])->name('so.destroy');
    Route::get('/so/{soUpload}', [SoController::class, 'result'])->name('so.result');
    Route::get('/so/{soUpload}/export/pdf', [SoController::class, 'exportPdf'])->name('so.export.pdf');
    Route::get('/so/{soUpload}/export/excel', [SoController::class, 'exportExcel'])->name('so.export.excel');
});

require __DIR__.'/settings.php';
