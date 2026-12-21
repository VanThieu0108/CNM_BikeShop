<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('order_number', 40)->unique();
            $table->string('status', 20)->default('pending')->index();
            $table->string('payment_status', 20)->default('unpaid')->index();
            $table->unsignedBigInteger('subtotal_vnd');
            $table->unsignedBigInteger('shipping_fee_vnd')->default(0);
            $table->unsignedBigInteger('total_vnd');
            $table->string('shipping_name');
            $table->string('shipping_phone', 30);
            $table->string('shipping_address_line');
            $table->string('shipping_ward')->nullable();
            $table->string('shipping_district')->nullable();
            $table->string('shipping_city');
            $table->text('customer_note')->nullable();
            $table->timestamp('stock_restored_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'created_at']);
        });

        Schema::create('order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('product_name');
            $table->string('sku', 80);
            $table->string('image_url')->nullable();
            $table->unsignedBigInteger('unit_price_vnd');
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('line_total_vnd');
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('provider', 30)->default('stripe');
            $table->string('provider_session_id')->nullable()->unique();
            $table->string('provider_payment_intent_id')->nullable()->unique();
            $table->unsignedBigInteger('amount_vnd');
            $table->char('currency', 3)->default('vnd');
            $table->string('status', 20)->default('pending')->index();
            $table->json('metadata')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->index(['order_id', 'status']);
        });

        Schema::create('webhook_events', function (Blueprint $table): void {
            $table->id();
            $table->string('provider', 30);
            $table->string('event_id')->unique();
            $table->string('event_type', 100)->index();
            $table->timestamp('processed_at')->nullable();
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_events');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
