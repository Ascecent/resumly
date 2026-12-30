<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resume_section_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignUlid('resume_section_id')->constrained();
            $table->string('locale');
            $table->string('heading')->nullable();
            $table->text('body')->nullable();
            $table->json('entries')->nullable();
            $table->json('sync')->nullable();
            $table->timestamps();

            $table->unique(['resume_section_id', 'locale']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resume_section_translations');
    }
};
