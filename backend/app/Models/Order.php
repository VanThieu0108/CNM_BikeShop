<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'order_number', 'status', 'payment_status', 'subtotal_vnd',
        'shipping_fee_vnd', 'total_vnd', 'shipping_name', 'shipping_phone',
        'shipping_address_line', 'shipping_ward', 'shipping_district', 'shipping_city',
        'customer_note', 'stock_restored_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal_vnd' => 'integer', 'shipping_fee_vnd' => 'integer', 'total_vnd' => 'integer',
            'stock_restored_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function items(): HasMany { return $this->hasMany(OrderItem::class); }
    public function payments(): HasMany { return $this->hasMany(Payment::class); }
}
