<?php

namespace Tests\Unit\Services;

use App\Models\Plan;
use App\Services\EntitlementService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class EntitlementServiceTest extends TestCase
{
    use RefreshDatabase;

    private EntitlementService $entitlementService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->entitlementService = new EntitlementService();
    }

    private function createPlanWithEntitlements(array $entitlements): Plan
    {
        $plan = Plan::create([
            'code' => 'test_plan',
            'name' => 'Test Plan',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        foreach ($entitlements as $key => $value) {
            $plan->entitlements()->create([
                'entitlement_key' => $key,
                'value' => $value,
            ]);
        }

        return $plan;
    }

    public function test_it_returns_all_plan_entitlements(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'monthly_credits' => 150,
            'hourly_image_limit' => 10,
            'commercial_use' => true,
        ]);

        $result = $this->entitlementService->getAll($plan);

        $this->assertSame(150, $result->get('monthly_credits'));
        $this->assertSame(10, $result->get('hourly_image_limit'));
        $this->assertTrue($result->get('commercial_use'));
    }

    public function test_it_returns_a_specific_entitlement(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'monthly_credits' => 150,
        ]);

        $result = $this->entitlementService->get(
            $plan,
            'monthly_credits'
        );

        $this->assertSame(150, $result);
    }

    public function test_it_returns_default_when_entitlement_does_not_exist(): void
    {
        $plan = $this->createPlanWithEntitlements([]);

        $result = $this->entitlementService->get(
            $plan,
            'unknown_entitlement',
            50
        );

        $this->assertSame(50, $result);
    }

    public function test_it_checks_boolean_entitlements(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'commercial_use' => true,
            'can_buy_credit_packs' => false,
        ]);

        $this->assertTrue(
            $this->entitlementService->allows($plan, 'commercial_use')
        );

        $this->assertFalse(
            $this->entitlementService->allows($plan, 'can_buy_credit_packs')
        );
    }

    public function test_it_recognizes_unlimited_quantity(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'daily_image_limit' => ['unlimited' => true],
        ]);

        $this->assertTrue(
            $this->entitlementService->isUnlimited(
                $plan,
                'daily_image_limit'
            )
        );

        $this->assertTrue(
            $this->entitlementService->allowsQuantity(
                $plan,
                'daily_image_limit',
                1000
            )
        );
    }

    public function test_it_enforces_quantity_limits(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'hourly_image_limit' => 10,
        ]);

        $this->assertTrue(
            $this->entitlementService->allowsQuantity(
                $plan,
                'hourly_image_limit',
                10
            )
        );

        $this->assertFalse(
            $this->entitlementService->allowsQuantity(
                $plan,
                'hourly_image_limit',
                11
            )
        );
    }

    public function test_it_rejects_negative_requested_quantity(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'hourly_image_limit' => 10,
        ]);

        $this->expectException(InvalidArgumentException::class);

        $this->entitlementService->allowsQuantity(
            $plan,
            'hourly_image_limit',
            -1
        );
    }

    public function test_it_checks_allowed_quality_levels(): void
    {
        $plan = $this->createPlanWithEntitlements([
            'quality_levels' => ['standard', 'high'],
        ]);

        $this->assertTrue(
            $this->entitlementService->allowsQuality($plan, 'standard')
        );

        $this->assertTrue(
            $this->entitlementService->allowsQuality($plan, 'HIGH')
        );

        $this->assertFalse(
            $this->entitlementService->allowsQuality($plan, 'ultra')
        );
    }
}
