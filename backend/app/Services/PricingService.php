<?php

namespace App\Services;

use App\Models\Plan;
use Illuminate\Support\Collection;
use InvalidArgumentException;

class PricingService
{
    public function __construct(
        protected EntitlementService $entitlementService
    ) {
    }

    /**
     * Get all active plans with pricing and entitlements.
     */
    public function getPlans(): Collection
    {
        return Plan::query()
            ->where('is_active', true)
            ->with([
                'prices' => function ($query) {
                    $query->where('is_active', true)
                        ->where(function ($query) {
                            $query->whereNull('effective_from')
                                ->orWhere(
                                    'effective_from',
                                    '<=',
                                    now()
                                );
                        })
                        ->where(function ($query) {
                            $query->whereNull('effective_until')
                                ->orWhere(
                                    'effective_until',
                                    '>',
                                    now()
                                );
                        });
                },
                'entitlements',
            ])
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * Get pricing information for one plan.
     */
    public function getPlanPricing(
        Plan $plan,
        string $interval
    ): array {
        if (!in_array($interval, ['monthly', 'annual'], true)) {
            throw new InvalidArgumentException(
                'Invalid billing interval.'
            );
        }

        $price = $plan->prices
            ->firstWhere('billing_interval', $interval);

        if ($plan->code === 'free') {
            $amount = 0;
        } elseif (!$price) {
            throw new InvalidArgumentException(
                "No active {$interval} price found for {$plan->code}."
            );
        } else {
            $amount = (int) $price->amount;
        }

        $taxEnabled = config('pricing.tax.enabled');
        $taxRate = (float) config('pricing.tax.rate', 0);

        $taxAmount = $taxEnabled
            ? (int) round($amount * $taxRate / 100)
            : 0;

        $taxIncluded = (bool) config(
            'pricing.tax.included_in_price',
            false
        );

        $totalAmount = $taxIncluded
            ? $amount
            : $amount + $taxAmount;

        $monthlyPrice = $plan->prices
            ->firstWhere('billing_interval', 'monthly');

        $annualSavings = 0;

        if (
            $interval === 'annual'
            && $monthlyPrice
        ) {
            $twelveMonthPrice = (int) $monthlyPrice->amount * 12;

            $annualSavings = max(
                0,
                $twelveMonthPrice - $amount
            );
        }

        return [
            'billing_interval' => $interval,
            'amount' => $amount,
            'tax' => [
                'enabled' => $taxEnabled,
                'name' => config('pricing.tax.name', 'GST'),
                'rate' => $taxRate,
                'amount' => $taxAmount,
                'included_in_price' => $taxIncluded,
            ],
            'total_amount' => $totalAmount,
            'annual_savings' => $annualSavings,
            'currency' => $price?->currency
                ?? config('pricing.currency', 'INR'),
        ];
    }

    /**
     * Get all pricing data for the customer-facing page.
     */
    public function getPricingData(
        string $interval = 'monthly'
    ): array {
        if (!in_array($interval, ['monthly', 'annual'], true)) {
            throw new InvalidArgumentException(
                'Invalid billing interval.'
            );
        }

        $plans = $this->getPlans();

        $planData = $plans->map(function (Plan $plan) use ($interval) {
            return [
                'code' => $plan->code,
                'name' => $plan->name,
                'description' => $plan->description,
                'pricing' => $this->getPlanPricing(
                    $plan,
                    $interval
                ),
                'entitlements' => $this->entitlementService
                    ->getAll($plan)
                    ->all(),
            ];
        });

        return [
            'currency' => config('pricing.currency', 'INR'),
            'currency_symbol' => config(
                'pricing.currency_symbol',
                '₹'
            ),
            'billing_interval' => $interval,
            'annual_billing' => config('pricing.annual_billing'),
            'plans' => $planData,
            'credit_packs' => config('pricing.credit_packs', []),
        ];
    }
}
