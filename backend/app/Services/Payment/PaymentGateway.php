<?php

namespace App\Services\Payment;

interface PaymentGateway
{
    public function createCheckoutSession(array $parameters, string $idempotencyKey): array;

    public function retrieveCheckoutSession(string $sessionId): array;
}
