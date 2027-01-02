<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();

        $connection = $app->make('db')->connection();

        if (
            ! $app->environment('testing')
            || $connection->getDriverName() !== 'sqlite'
            || $connection->getDatabaseName() !== ':memory:'
        ) {
            throw new RuntimeException(sprintf(
                'Unsafe test database. Environment: %s | Driver: %s | Database: %s',
                $app->environment(),
                $connection->getDriverName(),
                $connection->getDatabaseName()
            ));
        }

        return $app;
    }
}