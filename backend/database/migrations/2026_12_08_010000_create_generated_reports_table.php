<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('generated_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->nullable()->constrained('academic_periods')->onDelete('set null');
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('unit');
            $table->string('report_type');
            $table->string('title');
            $table->string('source_filename')->nullable();
            $table->string('source_pdf_path')->nullable();
            $table->json('extracted_metrics')->nullable();
            $table->json('extracted_sections')->nullable();
            $table->string('ai_provider')->nullable();
            $table->string('ai_model')->nullable();
            $table->json('generated_narratives')->nullable();
            $table->string('docx_path')->nullable();
            $table->string('status')->default('selesai');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('generated_reports');
    }
};
