<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plan_ai_models', function (Blueprint $table) {
            $table->id();

            $table->foreignId('plan_id')
                ->constrained('plans')
                ->restrictOnDelete();

            $table->foreignId('ai_model_id')
                ->constrained('ai_models')
                ->restrictOnDelete();

            // Controls whether this model is available to the plan.
            $table->boolean('is_enabled')->default(true);

            $table->timestamps();

            // A model should appear only once per plan.
            $table->unique(
                ['plan_id', 'ai_model_id'],
                'plan_ai_models_plan_model_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('plan_ai_models');
    }
};
