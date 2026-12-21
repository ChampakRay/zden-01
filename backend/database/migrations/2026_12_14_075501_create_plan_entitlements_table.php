<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plan_entitlements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('plan_id')
                ->constrained('plans')
                ->restrictOnDelete();

            // Unique entitlement identifier within a plan.
            $table->string('entitlement_key', 100);

            // Supports integers, booleans, strings, arrays and objects.
            $table->json('value');

            $table->timestamps();

            // Prevent duplicate entitlement keys for the same plan.
            $table->unique(
                ['plan_id', 'entitlement_key'],
                'plan_entitlements_plan_key_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_entitlements');
    }
};
