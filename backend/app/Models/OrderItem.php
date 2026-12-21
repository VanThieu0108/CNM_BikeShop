<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id', 'product_id', 'product_name', 'sku', 'image_url',
        'unit_price_vnd', 'quantity', 'line_total_vnd',
    ];

    protected function casts(): array
    {
        return ['unit_price_vnd' => 'integer', 'quantity' => 'integer', 'line_total_vnd' => 'integer'];
    }

    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
    public function product(): BelongsTo { return $this->belongsTo(Product::class); }
}
