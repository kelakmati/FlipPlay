<?php

use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\RatingController;
use App\Http\Controllers\Api\UserCollectionController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show'])
    ->parameters(['media' => 'media']);

    Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    Route::get('/users/{user}/collection', [UserCollectionController::class, 'index']);
    Route::post('/users/{user}/collection', [UserCollectionController::class, 'store']);
    Route::delete('/users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);

    Route::get('/ratings', [RatingController::class, 'index']);
    Route::post('/ratings', [RatingController::class, 'store']);
    Route::patch('/ratings/{rating}', [RatingController::class, 'update']);
    Route::delete('/ratings/{rating}', [RatingController::class, 'destroy']);

    Route::prefix('creator-studio')->middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)
            ->except(['index', 'show'])
            ->parameters(['media' => 'media']);
    });
});
