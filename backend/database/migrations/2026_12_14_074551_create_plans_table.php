
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table) {
            $table->id();

            // Unique identifier used internally by the application.
            $table->string('code', 50)->unique();

            // Display name shown to users.
            $table->string('name', 100);

            // Optional plan description.
            $table->text('description')->nullable();

            // Controls whether the plan is available.
            $table->boolean('is_active')->default(true);

            // Controls display order in the pricing page.
            $table->unsignedSmallInteger('sort_order')->default(0);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plans');
    }
};
