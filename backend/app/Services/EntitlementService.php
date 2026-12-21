<?php

namespace App\Services;

use App\Models\Plan;
use Illuminate\Support\Collection;
use InvalidArgumentException;

class EntitlementService
{
    /**
     * Get all entitlements belonging to a plan.
     */
    public function getAll(Plan $plan): Collection
    {
        return $plan->entitlements()
            ->get()
            ->mapWithKeys(function ($entitlement) {
                return [
                    $entitlement->entitlement_key => $entitlement->value,
                ];
            });
    }

    /**
     * Get a specific entitlement.
     */
    public function get(
        Plan $plan,
        string $key,
        mixed $default = null
    ): mixed {
        $entitlement = $plan->entitlements()
            ->where('entitlement_key', $key)
            ->first();

        if (!$entitlement) {
            return $default;
        }

        return $entitlement->value;
    }

    /**
     * Check whether a boolean entitlement is enabled.
     */
    public function allows(Plan $plan, string $key): bool
    {
        return $this->get($plan, $key, false) === true;
    }

    /**
     * Check whether an entitlement has an unlimited value.
     */
    public function isUnlimited(Plan $plan, string $key): bool
    {
        $value = $this->get($plan, $key);

        return is_array($value)
            && ($value['unlimited'] ?? false) === true;
    }

    /**
     * Check whether a requested quantity is within the plan limit.
     */
    public function allowsQuantity(
        Plan $plan,
        string $key,
        int $requested
    ): bool {
        if ($requested < 0) {
            throw new InvalidArgumentException(
                'Requested quantity cannot be negative.'
            );
        }

        if ($this->isUnlimited($plan, $key)) {
            return true;
        }

        $limit = $this->get($plan, $key);

        if (!is_int($limit) || $limit < 0) {
            return false;
        }

        return $requested <= $limit;
    }

    /**
     * Check whether a plan supports a requested quality.
     */
    public function allowsQuality(
        Plan $plan,
        string $quality
    ): bool {
        $allowedQualities = $this->get(
            $plan,
            'quality_levels',
            []
        );

        if (!is_array($allowedQualities)) {
            return false;
        }

        return in_array(
            strtolower($quality),
            $allowedQualities,
            true
        );
    }
}
