<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\RekapController;
use App\Http\Controllers\Api\SummaryController;
use App\Http\Controllers\Api\UploadController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    Route::get('/uploads', [UploadController::class, 'index']);
    Route::post('/uploads', [UploadController::class, 'store']);
    Route::delete('/uploads/{upload}', [UploadController::class, 'destroy']);

    Route::get('/uploads/{upload}/summary', [SummaryController::class, 'index']);
    Route::get('/uploads/{upload}/export/pdf', [SummaryController::class, 'exportPdf']);

    Route::get('/rekap', [RekapController::class, 'index']);
});
