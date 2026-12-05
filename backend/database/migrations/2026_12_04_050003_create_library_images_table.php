
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_images', function (Blueprint $table) {
            $table->id();

            $table->string('original_filename');
            $table->string('file_path')->unique();

            $table->string('category');
            $table->string('mime_type');
            $table->unsignedBigInteger('size_bytes');

            $table->foreignId('uploaded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('library_images');
    }
};
