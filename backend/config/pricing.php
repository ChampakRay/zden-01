<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Pricing Currency
    |--------------------------------------------------------------------------
    */

    'currency' => 'INR',

    'currency_symbol' => '₹',

    /*
    |--------------------------------------------------------------------------
    | Tax Configuration
    |--------------------------------------------------------------------------
    */

    'tax' => [
        'enabled' => true,
        'name' => 'GST',
        'rate' => 18.00,
        'included_in_price' => false,
    ],

    /*
    |--------------------------------------------------------------------------
    | Annual Billing Discount
    |--------------------------------------------------------------------------
    |
    | Annual customers pay for 10 months and receive 12 months
    | of subscription access.
    |
    */

    'annual_billing' => [
        'discounted_months' => 2,
        'total_months' => 12,
    ],

    /*
    |--------------------------------------------------------------------------
    | Credit Packs
    |--------------------------------------------------------------------------
    |
    | Amounts are stored in paise.
    | These are display-only for the current pricing module.
    |
    */

    'credit_packs' => [
        [
            'credits' => 100,
            'amount' => 39900,
            'currency' => 'INR',
            'is_active' => true,
        ],
        [
            'credits' => 300,
            'amount' => 109900,
            'currency' => 'INR',
            'is_active' => true,
        ],
        [
            'credits' => 1000,
            'amount' => 349900,
            'currency' => 'INR',
            'is_active' => true,
        ],
    ],

];
