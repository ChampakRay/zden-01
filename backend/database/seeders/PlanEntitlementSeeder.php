<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PlanEntitlementSeeder extends Seeder
{
    public function run(): void
    {
        $entitlements = [
            'free' => [
                'monthly_credits' => 0,
                'daily_image_limit' => 1,
                'hourly_image_limit' => 3,
                'quality_levels' => ['standard'],
                'commercial_use' => false,
                'relax_allowance' => 0,
                'can_buy_credit_packs' => false,
                'early_model_access' => false,
                'support_level' => 'help_page',
            ],

            'premium' => [
                'monthly_credits' => 150,
                'daily_image_limit' => ['unlimited' => true],
                'hourly_image_limit' => 10,
                'quality_levels' => ['standard', 'high'],
                'commercial_use' => true,
                'relax_allowance' => 0,
                'can_buy_credit_packs' => false,
                'early_model_access' => false,
                'support_level' => 'email',
            ],

            'plus' => [
                'monthly_credits' => 400,
                'daily_image_limit' => ['unlimited' => true],
                'hourly_image_limit' => 20,
                'quality_levels' => ['standard', 'high'],
                'commercial_use' => true,
                'relax_allowance' => 30,
                'can_buy_credit_packs' => true,
                'early_model_access' => false,
                'support_level' => 'email',
            ],

            'pro' => [
                'monthly_credits' => 1200,
                'daily_image_limit' => ['unlimited' => true],
                'hourly_image_limit' => 40,
                'quality_levels' => ['standard', 'high'],
                'commercial_use' => true,
                'relax_allowance' => 100,
                'can_buy_credit_packs' => true,
                'early_model_access' => true,
                'support_level' => 'priority_email',
            ],

            'pro_large' => [
                'monthly_credits' => 3500,
                'daily_image_limit' => ['unlimited' => true],
                'hourly_image_limit' => 60,
                'quality_levels' => ['standard', 'high'],
                'commercial_use' => true,
                'relax_allowance' => 200,
                'can_buy_credit_packs' => true,
                'early_model_access' => true,
                'support_level' => 'priority_email',
            ],
        ];

        DB::transaction(function () use ($entitlements) {
            foreach ($entitlements as $planCode => $features) {
                $plan = Plan::where('code', $planCode)->firstOrFail();

                foreach ($features as $key => $value) {
                    $plan->entitlements()->updateOrCreate(
                        ['entitlement_key' => $key],
                        ['value' => $value]
                    );
                }
            }
        });
    }
}
