<?php

use App\Http\Middleware\EnsureUserIsAdmin;
use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
        $middleware->alias([
            'admin' => EnsureUserIsAdmin::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request): bool => $request->is('api/*') || $request->expectsJson()
        );

        $exceptions->render(function (\Throwable $exception, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            if ($exception instanceof ValidationException) {
                return response()->json(ApiResponse::error(
                    'Validation failed',
                    'VALIDATION_ERROR',
                    $exception->errors(),
                ), 422);
            }

            if ($exception instanceof AuthenticationException) {
                return response()->json(ApiResponse::error('Unauthenticated', 'UNAUTHENTICATED'), 401);
            }

            if ($exception instanceof AuthorizationException) {
                return response()->json(ApiResponse::error('Forbidden', 'FORBIDDEN'), 403);
            }

            if ($exception instanceof ModelNotFoundException) {
                return response()->json(ApiResponse::error('Resource not found', 'NOT_FOUND'), 404);
            }

            $status = $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;
            $message = $status < 500 ? ($exception->getMessage() ?: 'Request failed') : 'Server error';
            $code = match ($status) {
                404 => 'NOT_FOUND',
                419 => 'CSRF_TOKEN_MISMATCH',
                429 => 'RATE_LIMITED',
                default => $status >= 500 ? 'SERVER_ERROR' : 'HTTP_ERROR',
            };

            return response()->json(ApiResponse::error($message, $code), $status);
        });
    })->create();
