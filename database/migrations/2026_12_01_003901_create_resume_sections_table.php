<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resume_sections', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignUlid('resume_id')->constrained();
            $table->string('type');
            $table->unsignedInteger('position')->default(0);
            $table->boolean('visible')->default(true);
            $table->json('style')->nullable();
            $table->json('entries')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resume_sections');
    }
};
