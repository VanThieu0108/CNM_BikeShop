<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DatabaseSafetyTest extends TestCase
{
    public function test_database_is_isolated(): void
    {
        $connection = DB::connection();

        $this->assertTrue(app()->environment('testing'));

        $this->assertSame(
            'sqlite',
            $connection->getDriverName()
        );

        $this->assertSame(
            ':memory:',
            $connection->getDatabaseName()
        );
    }
}