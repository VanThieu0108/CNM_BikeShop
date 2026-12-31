<?php

namespace Tests\Feature;

use App\Events\OrderPaid;
use App\Listeners\SendOrderPaidMail;
use App\Mail\ContactNotice;
use App\Mail\OrderPaidConfirmation;
use App\Mail\ResetPasswordMail;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\User;
use App\Services\Mail\MailService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class MailServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_paid_listener_queues_one_confirmation_with_order_snapshot(): void
    {
        Mail::fake();
        $user = User::factory()->create(['name' => 'Test Rider', 'email' => 'rider@example.test']);
        $order = Order::create([
            'user_id' => $user->id,
            'order_number' => 'BS-MAIL-100',
            'status' => 'confirmed',
            'payment_status' => 'paid',
            'subtotal_vnd' => 2500000,
            'shipping_fee_vnd' => 30000,
            'total_vnd' => 2530000,
            'shipping_name' => 'Test Rider',
            'shipping_phone' => '0900000000',
            'shipping_address_line' => '1 Bike Street',
            'shipping_ward' => 'Ward 1',
            'shipping_district' => 'District 1',
            'shipping_city' => 'Ho Chi Minh City',
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'product_name' => 'City Bike',
            'sku' => 'CITY-1',
            'unit_price_vnd' => 2500000,
            'quantity' => 1,
            'line_total_vnd' => 2500000,
        ]);
        Payment::create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'amount_vnd' => 2530000,
            'currency' => 'vnd',
            'status' => 'succeeded',
            'paid_at' => now(),
        ]);

        app(SendOrderPaidMail::class)->handle(new OrderPaid($order), app(MailService::class));

        Mail::assertQueued(OrderPaidConfirmation::class, 1);
        Mail::assertQueued(OrderPaidConfirmation::class, fn (OrderPaidConfirmation $mail): bool => $mail->hasTo('rider@example.test') && $mail->order->order_number === 'BS-MAIL-100'
        );
        $html = (new OrderPaidConfirmation($order->load(['items', 'payments'])))->render();
        $this->assertStringContainsString('2.530.000 ₫', $html);
        $this->assertStringContainsString('City Bike', $html);
        $this->assertStringContainsString('1 Bike Street', $html);
        $this->assertStringContainsString('Bike Shop', $html);
    }

    public function test_contact_and_password_reset_mailables_are_queued(): void
    {
        Mail::fake();
        config(['mail.contact_to' => 'contact@example.test']);
        $user = User::factory()->create(['email' => 'rider@example.test']);
        $contact = ContactMessage::create([
            'name' => 'Visitor',
            'email' => 'visitor@example.test',
            'subject' => 'Bike size question',
            'message' => 'Please help me choose a size.',
            'status' => 'new',
        ]);
        $service = app(MailService::class);

        $service->sendContactNotice($contact);
        $service->sendPasswordResetLink($user, 'https://localhost/reset-password?token=fake-token');

        Mail::assertQueued(ContactNotice::class, 1);
        Mail::assertQueued(ContactNotice::class, fn (ContactNotice $mail): bool => $mail->hasTo('contact@example.test'));
        Mail::assertQueued(ResetPasswordMail::class, 1);
        Mail::assertQueued(ResetPasswordMail::class, fn (ResetPasswordMail $mail): bool => $mail->hasTo('rider@example.test') && str_contains($mail->resetUrl, 'fake-token')
        );
    }
}
