<?php

namespace App\Support;

use Illuminate\Pagination\AbstractPaginator;

class ApiResponse
{
    public static function success(mixed $data = null, string $message = 'OK', int $status = 200)
    {
        $body = [
            'success' => true,
            'message' => $message,
            'data' => $data,
        ];

        if ($data instanceof AbstractPaginator) {
            $body['data'] = $data->items();
            $body['meta'] = [
                'current_page' => $data->currentPage(),
                'last_page' => $data->lastPage(),
                'per_page' => $data->perPage(),
                'total' => $data->total(),
            ];
        }

        return response()->json($body, $status);
    }

    public static function error(string $message, string $code, array $errors = [], array $meta = []): array
    {
        $body = [
            'success' => false,
            'message' => $message,
            'code' => $code,
        ];

        if ($errors !== []) {
            $body['errors'] = $errors;
        }

        if ($meta !== []) {
            $body['meta'] = $meta;
        }

        return $body;
    }

    public static function notImplemented(string $owner)
    {
        return response()->json(self::error(
            'This endpoint is a foundation placeholder.',
            'NOT_IMPLEMENTED',
            meta: ['owner' => $owner],
        ), 501);
    }
}
