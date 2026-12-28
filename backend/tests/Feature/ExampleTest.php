<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_root_returns_api_status(): void
    {
        $this->getJson('/')
            ->assertOk()
            ->assertJson([
                'service' => 'YCDC API',
                'status' => 'ok',
            ]);
    }
}
