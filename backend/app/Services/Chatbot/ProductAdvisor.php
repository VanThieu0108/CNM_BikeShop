<?php

namespace App\Services\Chatbot;

use App\Models\Product;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class ProductAdvisor
{
    private const MAX_RESULTS = 4;

    private const STOPWORDS = [
        'xe', 'dap', 'cua', 'cho', 'voi', 'mot', 'cac', 'nhung', 'nay', 'the',
        'nao', 'ban', 'co', 'khong', 'duoc', 'lam', 'theo', 'tu', 'khi', 'thi',
        'da', 'rat', 'qua', 'giup', 'van', 'nhe', 'nha', 'oi', 'uk', 'ok', 'dc',
        'vay', 'nhu', 'nhieu', 'hon', 'kem', 'tren', 'duoi', 'ngang', 'tam', 'chung',
        'cu', 'moi', 'dep', 'tot', 'hay', 'phu', 'hop', 'nen', 'can', 'muon', 'tim',
        'mua', 'loai', 'hang', 'size', 'mau', 'phuong', 'tien', 'gio', 'sam', 'ngoai',
        'troi', 'pho', 'dia', 'hinh', 'chi', 'minh', 'shop', 'bike', 'bikes', 'min',
        'max', 'luon', 'ngay', 'roi', 'di', 'nua', 'gia', 'bao', 'phi', 'ton',
        'ship', 'giao', 'san', 'pham', 'hoi', 'cho', 'xem',
    ];

    /**
     * Build an assistant reply for a user message.
     *
     * @return array{content: string, metadata: array<string, mixed>}
     */
    public function reply(string $content): array
    {
        $normalized = $this->normalize($content);

        if ($normalized === '') {
            return $this->fallback();
        }

        if ($this->isGreeting($normalized)) {
            return $this->greeting();
        }

        if ($this->isThanks($normalized)) {
            return $this->thanks();
        }

        if ($this->wantsCatalog($normalized)) {
            return $this->catalogAnswer();
        }

        if ($faq = $this->faqAnswer($normalized)) {
            return $faq;
        }

        $budget = $this->parseBudget($normalized);

        if ($budget !== null || $this->wantsRecommendation($normalized)) {
            return $this->recommend($budget);
        }

        if ($this->asksStock($normalized)) {
            return $this->stockAnswer($normalized);
        }

        if ($this->asksPrice($normalized)) {
            return $this->priceAnswer($normalized);
        }

        return $this->searchAnswer($normalized);
    }

    private function greeting(): array
    {
        return [
            'content' => "Xin chào! Mình là trợ lý tư vấn xe đạp của Bike Shop.\n"
                ."Mình có thể giúp bạn:\n"
                ."- Tìm xe theo tên, hãng hoặc loại (ví dụ: Giant Escape 3, xe đường trường)\n"
                ."- Xem giá và tình trạng còn hàng\n"
                ."- Gợi ý xe theo ngân sách (ví dụ: dưới 15 triệu)\n\n"
                ."Bạn cần mình hỗ trợ gì ạ?",
            'metadata' => [],
        ];
    }

    private function thanks(): array
    {
        return [
            'content' => 'Không có gì! Nếu cần thêm thông tin về xe đạp, bạn cứ hỏi mình nhé.',
            'metadata' => [],
        ];
    }

    private function fallback(): array
    {
        return [
            'content' => "Mình chưa tìm thấy thông tin phù hợp với câu hỏi đó.\n"
                ."Bạn có thể thử hỏi theo tên xe (ví dụ: Trek Marlin 5), hãng (Giant, Trek), "
                ."loại xe (đường trường, địa hình) hoặc ngân sách (ví dụ: dưới 15 triệu). "
                ."Nếu cần hỗ trợ trực tiếp, bạn xem trang Liên hệ nhé.",
            'metadata' => [],
        ];
    }

    private function catalogAnswer(): array
    {
        $products = Product::with(['category', 'brand'])
            ->where('status', 'active')
            ->orderBy('id')
            ->limit(5)
            ->get();

        if ($products->isEmpty()) {
            return [
                'content' => 'Hiện shop chưa có mẫu xe nào để hiển thị. Bạn quay lại sau nhé.',
                'metadata' => [],
            ];
        }

        $lines = $products->map(fn (Product $p) => $this->describeLine($p))->implode("\n");

        return [
            'content' => "Hiện shop đang có các mẫu xe:\n{$lines}\nBạn muốn xem chi tiết mẫu nào cứ hỏi mình nhé.",
            'metadata' => ['products' => $products->map(fn (Product $p) => $this->productPayload($p))->all()],
        ];
    }

    private function priceAnswer(string $normalized): array
    {
        $matches = $this->matchingProducts($normalized);

        if ($matches->isEmpty()) {
            return [
                'content' => 'Bạn cho mình biết tên hoặc dòng xe muốn hỏi giá nhé. Ví dụ: “Giá xe Giant Escape 3 là bao nhiêu?”',
                'metadata' => [],
            ];
        }

        $lines = $matches->map(fn (Product $p) => "- {$p->name}: {$this->formatPrice($p->price_vnd)}")->implode("\n");

        return [
            'content' => "Giá các mẫu xe bạn hỏi:\n{$lines}",
            'metadata' => ['products' => $matches->map(fn (Product $p) => $this->productPayload($p))->all()],
        ];
    }

    private function stockAnswer(string $normalized): array
    {
        $matches = $this->matchingProducts($normalized);

        if ($matches->isEmpty()) {
            return [
                'content' => 'Bạn cho mình biết tên xe muốn kiểm tra tồn kho nhé. Ví dụ: “Xe Trek Marlin 5 còn hàng không?”',
                'metadata' => [],
            ];
        }

        $lines = $matches->map(function (Product $p): string {
            $stock = $p->stock_quantity > 0 ? "còn {$p->stock_quantity} chiếc" : 'hết hàng';
            return "- {$p->name}: {$stock}";
        })->implode("\n");

        return [
            'content' => "Tình trạng kho hiện tại:\n{$lines}",
            'metadata' => ['products' => $matches->map(fn (Product $p) => $this->productPayload($p))->all()],
        ];
    }

    private function searchAnswer(string $normalized): array
    {
        $matches = $this->matchingProducts($normalized);

        if ($matches->isEmpty()) {
            return $this->fallback();
        }

        $lines = $matches->map(fn (Product $p) => $this->describeLine($p))->implode("\n");

        return [
            'content' => "Mình tìm thấy vài mẫu xe phù hợp với bạn:\n{$lines}\nBạn muốn xem giá chi tiết hay tình trạng kho cứ hỏi tiếp nhé.",
            'metadata' => ['products' => $matches->map(fn (Product $p) => $this->productPayload($p))->all()],
        ];
    }

    /**
     * @param  array{min: int, max: int, typical: int}|null  $budget
     */
    private function recommend(?array $budget): array
    {
        $pool = Product::with(['category', 'brand'])->where('status', 'active')->get();

        if ($pool->isEmpty()) {
            return [
                'content' => 'Hiện shop chưa có mẫu xe nào trong hệ thống. Bạn quay lại sau nhé.',
                'metadata' => [],
            ];
        }

        $note = '';
        if ($budget !== null) {
            $candidates = $pool->filter(
                fn (Product $p) => $p->price_vnd >= $budget['min'] && $p->price_vnd <= $budget['max']
            )->sortBy('price_vnd')->values();

            if ($candidates->isEmpty()) {
                $candidates = $pool->sortBy('price_vnd')->values();
                $note = "Chưa có mẫu nào đúng khoảng ngân sách bạn nêu, mình gợi ý các mẫu giá tốt nhất:\n";
            } else {
                $note = "Với khoảng ngân sách {$this->formatPrice($budget['typical'])}, mình gợi ý:\n";
            }
        } else {
            $featured = $pool->where('is_featured', true)->sortBy('price_vnd')->values();
            $candidates = $featured->isNotEmpty() ? $featured : $pool->sortBy('price_vnd')->values();
            $note = "Mình gợi ý vài mẫu đang được quan tâm:\n";
        }

        $picked = $candidates->take(3);
        $lines = $picked->map(fn (Product $p) => $this->describeLine($p))->implode("\n");

        return [
            'content' => $note.$lines."\nBạn muốn mình tư vấn thêm theo nhu cầu sử dụng (đường trường, địa hình, ngân sách) cứ nói nhé.",
            'metadata' => ['products' => $picked->map(fn (Product $p) => $this->productPayload($p))->all()],
        ];
    }

    /**
     * @return array{min: int, max: int, typical: int}|null
     */
    private function parseBudget(string $normalized): ?array
    {
        if (! preg_match('/(\d+(?:[.,]\d+)?)\s*(trieu|nghin|ngan|vnd|dong|tr|k|m)\b/', $normalized, $m)) {
            return null;
        }

        $amount = (float) str_replace(',', '.', $m[1]);
        $unit = $m[2];

        $multiplier = match ($unit) {
            'trieu', 'tr', 'm' => 1_000_000,
            'nghin', 'ngan', 'k' => 1_000,
            default => 1,
        };

        $value = (int) round($amount * $multiplier);
        if ($value <= 0) {
            return null;
        }

        if (preg_match('/\b(duoi|toi da|max|khong qua)\b/', $normalized)) {
            return ['min' => 0, 'max' => $value, 'typical' => $value];
        }

        if (preg_match('/\b(tren|it nhat|min)\b/', $normalized)) {
            return ['min' => $value, 'max' => PHP_INT_MAX, 'typical' => $value];
        }

        return [
            'min' => (int) round($value * 0.7),
            'max' => (int) round($value * 1.3),
            'typical' => $value,
        ];
    }

    /**
     * Score active products against the keywords found in the message.
     *
     * @return Collection<int, Product>
     */
    private function matchingProducts(string $normalized): Collection
    {
        $keywords = $this->keywords($normalized);

        if ($keywords === []) {
            return collect();
        }

        return Product::with(['category', 'brand'])
            ->where('status', 'active')
            ->get()
            ->map(function (Product $product) use ($normalized, $keywords): array {
                $haystack = $this->normalize(implode(' ', array_filter([
                    $product->name,
                    $product->description ?? '',
                    $product->brand?->name,
                    $product->category?->name,
                ])));

                $score = 0;
                foreach ($keywords as $keyword) {
                    if (str_contains($haystack, $keyword)) {
                        $score++;
                    }
                }

                $productName = $this->normalize($product->name);
                if ($productName !== '' && str_contains($normalized, $productName)) {
                    $score += 3;
                }

                return ['product' => $product, 'score' => $score];
            })
            ->filter(fn (array $row) => $row['score'] > 0)
            ->sortByDesc('score')
            ->take(self::MAX_RESULTS)
            ->pluck('product')
            ->values();
    }

    /**
     * @return list<string>
     */
    private function keywords(string $normalized): array
    {
        $tokens = preg_split('/[^a-z0-9]+/', $normalized, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return collect($tokens)
            ->filter(fn (string $token) => strlen($token) >= 3 && ! in_array($token, self::STOPWORDS, true))
            ->unique()
            ->take(8)
            ->values()
            ->all();
    }

    private function describeLine(Product $product): string
    {
        $brand = $product->brand?->name ?? 'Bike Shop';
        $category = $product->category?->name ?? 'Xe đạp';
        $stock = $product->stock_quantity > 0 ? "còn {$product->stock_quantity} chiếc" : 'hết hàng';

        return "- {$product->name} ({$brand} · {$category}): {$this->formatPrice($product->price_vnd)} — {$stock}";
    }

    /**
     * @return array<string, mixed>
     */
    private function productPayload(Product $product): array
    {
        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'name' => $product->name,
            'price_vnd' => $product->price_vnd,
            'stock_quantity' => $product->stock_quantity,
            'in_stock' => $product->stock_quantity > 0,
            'brand' => $product->brand?->name,
            'category' => $product->category?->name,
        ];
    }

    private function formatPrice(int $priceVnd): string
    {
        return number_format($priceVnd, 0, ',', '.').'đ';
    }

    private function normalize(string $text): string
    {
        $lower = mb_strtolower($text);
        $lower = str_replace('đ', 'd', $lower);
        $ascii = Str::ascii($lower);

        return trim((string) preg_replace('/[^a-z0-9]+/', ' ', $ascii));
    }

    private function isGreeting(string $normalized): bool
    {
        return (bool) preg_match('/\b(xin chao|chao|hello|hi|hey|alo|halo)\b/', $normalized)
            && ! str_contains($normalized, 'xe');
    }

    private function isThanks(string $normalized): bool
    {
        return (bool) preg_match('/\b(cam on|cam on nha|thank|thanks|tks)\b/', $normalized);
    }

    private function wantsCatalog(string $normalized): bool
    {
        return (bool) preg_match('/\b(liet ke|danh sach|tat ca|toan bo|nhung loai|cac loai|co nhung|show|xem het|all)\b/', $normalized);
    }

    private function wantsRecommendation(string $normalized): bool
    {
        if (preg_match('/\b(goi y|tu van|nen mua|nen chon|phu hop|lua chon|recommend|suggest|xe nao|xe gi|tim xe|chon xe|mua xe|toi nen|minh nen)\b/', $normalized)) {
            return true;
        }

        return str_contains($normalized, 'xe')
            && (bool) preg_match('/\b(mua|tim|muon|can|chon)\b/', $normalized);
    }

    private function asksPrice(string $normalized): bool
    {
        return (bool) preg_match('/\b(gia|price|bao nhieu|phi|ton)\b/', $normalized);
    }

    private function asksStock(string $normalized): bool
    {
        return (bool) preg_match('/\b(con hang|ton kho|stock|available|het hang|con khong|con may)\b/', $normalized);
    }

    private function faqAnswer(string $normalized): ?array
    {
        if (preg_match('/\b(giao hang|ship|vanchuyen|van chuyen|delivery|bao lau|bao nhieu ngay)\b/', $normalized)) {
            return [
                'content' => 'Bike Shop hỗ trợ giao hàng toàn quốc. Thời gian giao thường từ 2–5 ngày làm việc tùy khu vực. '
                    .'Phí vận chuyển và thời gian cụ thể sẽ được tính khi bạn đặt đơn. Bạn có thể thêm xe vào giỏ hàng để xem chi tiết.',
                'metadata' => [],
            ];
        }

        if (preg_match('/\b(bao hanh|warranty|bao tri|sua chua)\b/', $normalized)) {
            return [
                'content' => 'Xe đạp tại Bike Shop được bảo hành theo chính sách của từng hãng sản xuất. '
                    .'Bạn cho mình biết tên mẫu xe cụ thể để mình kiểm tra thông tin bảo hành chính xác hơn nhé.',
                'metadata' => [],
            ];
        }

        if (preg_match('/\b(cua hang|dia chi|showroom|mo cua|gio mo cua|o dau|he thong thong)\b/', $normalized)) {
            return [
                'content' => 'Bạn xem địa chỉ và thông tin cửa hàng ở trang Liên hệ nhé. '
                    .'Nếu cần hỗ trợ nhanh, để lại tin nhắn liên hệ hoặc chat tiếp với mình.',
                'metadata' => [],
            ];
        }

        return null;
    }
}
