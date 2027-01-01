<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();

        // Chặn trước RefreshDatabase nếu cấu hình Docker trỏ nhầm về database thật.
        if (! $app->environment('testing')
            || config('database.default') !== 'sqlite'
            || config('database.connections.sqlite.database') !== ':memory:'
            || ! empty(config('database.connections.sqlite.url'))) {
            throw new \RuntimeException('Chỉ được chạy test bằng SQLite :memory: trong môi trường testing.');
        }

        return $app;
    }
}
