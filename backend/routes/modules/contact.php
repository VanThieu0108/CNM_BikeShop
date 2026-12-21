<?php

use App\Http\Controllers\Api\Contact\ContactController;
use Illuminate\Support\Facades\Route;

Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:10,1');
