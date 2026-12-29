<?php

namespace App\Services\Product;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProductImageService
{
    /** Luôn gọi khi transaction đã khóa hàng product cha. */
    public function sync(Product $product, array $data, array $files, array &$createdPaths, array &$removedUrls): void
    {
        if (! array_key_exists('image_order', $data) && ! $files && ! array_key_exists('primary_image', $data)) {
            return;
        }
        $existing = $product->images()->orderBy('id')->get()->keyBy(fn ($image) => 'image:'.$image->id);
        $order = $data['image_order'] ?? array_merge($existing->keys()->all(), array_map(fn ($i) => 'upload:'.$i, array_keys($files)));
        if (count($order) > config('product.max_images')) {
            throw ValidationException::withMessages(['images' => 'Mỗi sản phẩm tối đa '.config('product.max_images').' ảnh.']);
        }
        $usedUploads = [];
        foreach ($order as $token) {
            if (str_starts_with($token, 'image:')) {
                if (! $existing->has($token)) {
                    throw ValidationException::withMessages(['images' => 'Ảnh không thuộc sản phẩm này hoặc đã bị xóa.']);
                }
            } elseif (str_starts_with($token, 'upload:') && array_key_exists((int) substr($token, 7), $files)) {
                $usedUploads[] = (int) substr($token, 7);
            } else {
                throw ValidationException::withMessages(['images' => 'Thứ tự ảnh không hợp lệ.']);
            }
        }
        if (count(array_unique($order)) !== count($order) || count($usedUploads) !== count($files) || count(array_unique($usedUploads)) !== count($files)) {
            throw ValidationException::withMessages(['images' => 'Mỗi ảnh phải xuất hiện đúng một lần trong danh sách.']);
        }
        $primary = $data['primary_image'] ?? null;
        if ($primary !== null && ! in_array($primary, $order, true)) {
            throw ValidationException::withMessages(['primary_image' => 'Ảnh đại diện phải thuộc danh sách ảnh.']);
        }
        $primary ??= $existing->first(fn ($image, $token) => $image->is_primary && in_array($token, $order, true))?->id;
        if (is_int($primary)) {
            $primary = 'image:'.$primary;
        }
        $primary ??= $order[0] ?? null;
        foreach ($existing as $token => $image) {
            if (! in_array($token, $order, true)) {
                $removedUrls[] = $image->image_url;
                $image->delete();
            }
        }
        foreach ($order as $position => $token) {
            if ($existing->has($token)) {
                $existing[$token]->update(['sort_order' => $position, 'is_primary' => $token === $primary]);

                continue;
            }
            $file = $files[(int) substr($token, 7)];
            $size = @getimagesize($file->getRealPath());
            if ($size === false || $size[0] < 1 || $size[1] < 1) {
                throw ValidationException::withMessages(['images' => 'Nội dung ảnh tải lên không hợp lệ.']);
            }
            // Laravel tạo tên ngẫu nhiên; không dùng tên gốc hoặc đường dẫn do client cung cấp.
            $path = Storage::disk('public')->putFile('products/'.$product->id, $file);
            if ($path === false) {
                throw new \RuntimeException('Không lưu được ảnh sản phẩm.');
            }
            $createdPaths[] = $path;
            $product->images()->create([
                'image_url' => Storage::disk('public')->url($path), 'alt_text' => $product->name,
                'sort_order' => $position, 'is_primary' => $token === $primary,
            ]);
        }
    }

    public function upload(int $productId, array $files): Product
    {
        $paths = [];
        $removed = [];
        try {
            return DB::transaction(function () use ($productId, $files, &$paths, &$removed): Product {
                $product = Product::lockForUpdate()->findOrFail($productId);
                $this->sync($product, [], $files, $paths, $removed);

                return $product->load('images');
            });
        } catch (\Throwable $exception) {
            $this->removePaths($paths);
            throw $exception;
        }
    }

    public function change(int $productId, ?int $imageId, string $action, array $imageIds = []): Product
    {
        $paths = [];
        $removed = [];
        $product = DB::transaction(function () use ($productId, $imageId, $action, $imageIds, &$paths, &$removed): Product {
            $product = Product::lockForUpdate()->findOrFail($productId);
            $images = $product->images()->get();
            if ($imageId !== null) {
                $product->images()->findOrFail($imageId);
            }
            if ($action === 'reorder' && (count($imageIds) !== $images->count() || array_diff($imageIds, $images->pluck('id')->all()))) {
                throw ValidationException::withMessages(['image_ids' => 'Danh sách phải gồm đầy đủ ảnh thuộc sản phẩm, mỗi ảnh đúng một lần.']);
            }
            $ids = $action === 'reorder' ? $imageIds : $images->pluck('id')->filter(fn ($id) => $action !== 'delete' || $id !== $imageId)->values()->all();
            $data = ['image_order' => array_map(fn ($id) => 'image:'.$id, $ids)];
            if ($action === 'primary') {
                $data['primary_image'] = 'image:'.$imageId;
            }
            $this->sync($product, $data, [], $paths, $removed);

            return $product->load('images');
        });
        $this->removeUnused($removed);

        return $product;
    }

    private function ownedPath(string $url): ?string
    {
        $prefix = rtrim(Storage::disk('public')->url(''), '/').'/';
        if (str_starts_with($url, $prefix)) {
            $path = substr($url, strlen($prefix));
        } elseif (str_starts_with($url, '/storage/')) {
            $path = substr($url, 9);
        } else {
            return null;
        }

        return preg_match('~\Aproducts/[0-9]+/[a-zA-Z0-9_-]+\.(?:webp|jpg|jpeg|png)\z~', $path) ? $path : null;
    }

    public function removeUnused(array $urls): void
    {
        foreach (array_unique($urls) as $url) {
            $path = $this->ownedPath($url);
            if ($path === null) {
                continue;
            }
            $aliases = [$url, '/storage/'.$path, Storage::disk('public')->url($path)];
            if (! ProductImage::whereIn('image_url', array_unique($aliases))->exists()) {
                $this->removePaths([$path]);
            }
        }
    }

    public function removePaths(array $paths): void
    {
        foreach ($paths as $path) {
            try {
                if (! Storage::disk('public')->delete($path)) {
                    Log::warning('Không dọn được ảnh sản phẩm.', ['path' => $path]);
                }
            } catch (\Throwable $exception) {
                // Không báo lỗi lưu sau khi DB đã commit; tránh client tạo lại sản phẩm.
                Log::warning('Không dọn được ảnh sản phẩm.', ['path' => $path, 'message' => $exception->getMessage()]);
            }
        }
    }
}
