<?php

namespace App\Providers;

use App\Events\ContactSubmitted;
use App\Events\OrderPaid;
use App\Listeners\SendContactMail;
use App\Listeners\SendOrderPaidMail;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        OrderPaid::class => [SendOrderPaidMail::class],
        ContactSubmitted::class => [SendContactMail::class],
    ];
}
