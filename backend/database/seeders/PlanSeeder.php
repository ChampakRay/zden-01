<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'code' => 'free',
                'name' => 'Free',
                'description' => 'Free plan for trying Zden.',
                'sort_order' => 1,
                'prices' => [],
            ],
            [
                'code' => 'premium',
                'name' => 'Premium',
                'description' => 'For individuals starting with AI image generation.',
                'sort_order' => 2,
                'prices' => [
                    'monthly' => 49900,
                    'annual' => 499000,
                ],
            ],
            [
                'code' => 'plus',
                'name' => 'Plus',
                'description' => 'For regular AI image generation.',
                'sort_order' => 3,
                'prices' => [
                    'monthly' => 129900,
                    'annual' => 1299000,
                ],
            ],
            [
                'code' => 'pro',
                'name' => 'Pro',
                'description' => 'For professional creators.',
                'sort_order' => 4,
                'prices' => [
                    'monthly' => 349900,
                    'annual' => 3499000,
                ],
            ],
            [
                'code' => 'pro_large',
                'name' => 'Pro Large',
                'description' => 'For high-volume professional creators.',
                'sort_order' => 5,
                'prices' => [
                    'monthly' => 999900,
                    'annual' => 9999000,
                ],
            ],
        ];

        DB::transaction(function () use ($plans) {
            foreach ($plans as $planData) {
                $prices = $planData['prices'];

                unset($planData['prices']);

                $plan = Plan::updateOrCreate(
                    ['code' => $planData['code']],
                    $planData
                );

                foreach ($prices as $interval => $amount) {
                    $plan->prices()->updateOrCreate(
                        [
                            'billing_interval' => $interval,
                            'effective_from' => null,
                        ],
                        [
                            'amount' => $amount,
                            'currency' => 'INR',
                            'is_active' => true,
                            'effective_until' => null,
                        ]
                    );
                }
            }
        });
    }
}
