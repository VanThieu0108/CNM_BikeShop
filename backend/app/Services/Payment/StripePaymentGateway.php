<?php

namespace App\Services\Payment;

use Stripe\StripeClient;

class StripePaymentGateway implements PaymentGateway
{
    private function client(): StripeClient
    {
        $secret = (string) config('services.stripe.secret');
        if ($secret === '') {
            throw new \RuntimeException('Stripe is not configured.');
        }

        return new StripeClient($secret);
    }

    public function createCheckoutSession(array $parameters, string $idempotencyKey): array
    {
        $session = $this->client()->checkout->sessions->create($parameters, ['idempotency_key' => $idempotencyKey]);

        return ['id' => $session->id, 'url' => $session->url, 'expires_at' => $session->expires_at];
    }

    public function retrieveCheckoutSession(string $sessionId): array
    {
        $session = $this->client()->checkout->sessions->retrieve($sessionId);

        return ['id' => $session->id, 'url' => $session->url, 'status' => $session->status, 'expires_at' => $session->expires_at];
    }
}
