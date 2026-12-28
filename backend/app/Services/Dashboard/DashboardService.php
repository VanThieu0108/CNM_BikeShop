<?php

namespace App\Services\Dashboard;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Every figure covers the same orders: paid, not cancelled, and placed within
 * the last N days including today. Revenue includes the shipping fee.
 */
class DashboardService
{
    private const TOP_PRODUCTS = 5;

    public function summary(int $days): array
    {
        $totals = $this->paidOrders($days)
            ->toBase()
            ->selectRaw('COALESCE(SUM(total_vnd), 0) AS revenue_vnd, COUNT(*) AS orders_count, COUNT(DISTINCT user_id) AS customers_count')
            ->first();

        return [
            'revenue_vnd' => (int) $totals->revenue_vnd,
            'orders_count' => (int) $totals->orders_count,
            'items_sold' => (int) $this->soldItems($days)->sum('quantity'),
            'customers_count' => (int) $totals->customers_count,
        ];
    }

    /** One row per day, oldest first; days without orders are filled with zero. */
    public function dailySales(int $days): array
    {
        $byDate = $this->paidOrders($days)
            ->toBase()
            ->selectRaw('DATE(created_at) AS sale_date, SUM(total_vnd) AS revenue_vnd, COUNT(*) AS orders_count')
            ->groupByRaw('DATE(created_at)')
            ->get()
            ->keyBy('sale_date');
        $start = $this->startDate($days);

        return array_map(function (int $offset) use ($start, $byDate): array {
            $date = $start->copy()->addDays($offset)->toDateString();
            $day = $byDate->get($date);

            return [
                'date' => $date,
                'revenue_vnd' => (int) ($day->revenue_vnd ?? 0),
                'orders_count' => (int) ($day->orders_count ?? 0),
            ];
        }, range(0, $days - 1));
    }

    /** Grouped by the SKU snapshot, so sales of a deleted product still count. */
    public function topProducts(int $days): array
    {
        return $this->soldItems($days)
            ->toBase()
            ->selectRaw('sku, MAX(product_id) AS product_id, MAX(product_name) AS name, SUM(quantity) AS quantity_sold, SUM(line_total_vnd) AS revenue_vnd')
            ->groupBy('sku')
            ->orderByDesc('quantity_sold')
            ->orderByDesc('revenue_vnd')
            ->orderBy('sku')
            ->limit(self::TOP_PRODUCTS)
            ->get()
            ->map(fn (object $row): array => [
                'product_id' => $row->product_id === null ? null : (int) $row->product_id,
                'name' => $row->name,
                'sku' => $row->sku,
                'quantity_sold' => (int) $row->quantity_sold,
                'revenue_vnd' => (int) $row->revenue_vnd,
            ])
            ->all();
    }

    private function paidOrders(int $days): Builder
    {
        return Order::query()
            ->where('payment_status', 'paid')
            ->where('status', '!=', 'cancelled')
            ->where('created_at', '>=', $this->startDate($days));
    }

    private function soldItems(int $days): Builder
    {
        return OrderItem::query()->whereIn('order_id', $this->paidOrders($days)->select('id'));
    }

    private function startDate(int $days): Carbon
    {
        return today()->subDays($days - 1);
    }
}
