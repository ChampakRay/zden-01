<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plan_prices', function (Blueprint $table) {
            $table->id();

            $table->foreignId('plan_id')
                ->constrained('plans')
                ->restrictOnDelete();

            // monthly or annual
            $table->enum('billing_interval', ['monthly', 'annual']);

            // Price stored in paise. Example: ₹499 = 49900.
            $table->unsignedBigInteger('amount');

            // ISO currency code.
            $table->char('currency', 3)->default('INR');

            // Allows prices to be activated or deactivated.
            $table->boolean('is_active')->default(true);

            // When this price becomes valid.
            $table->timestamp('effective_from')->nullable();

            // When this price stops being valid.
            $table->timestamp('effective_until')->nullable();

            $table->timestamps();

            $table->index(
                ['plan_id', 'billing_interval', 'is_active'],
                'plan_prices_lookup_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_prices');
    }
};
