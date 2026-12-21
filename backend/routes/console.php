<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('bike-shop:about', function (): void {
    $this->info('Bike Shop API foundation');
})->purpose('Display Bike Shop project information');
