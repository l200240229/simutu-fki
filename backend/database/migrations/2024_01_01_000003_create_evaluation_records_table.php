<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('evaluation_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained('academic_periods')->onDelete('cascade');
            $table->string('unit'); // 'Teknik Informatika', 'Ilmu Komunikasi', 'Fakultas FKI'
            $table->string('category'); // 'Standar Pembelajaran', 'Kualifikasi Dosen & EDOM', 'Penelitian & Publikasi', 'Sarana & Lab', 'Kepuasan Mahasiswa'
            $table->string('indicator_code'); // e.g. 'STD-01', 'EDOM-02'
            $table->string('indicator_name'); // e.g. "Rerata Skor Evaluasi Dosen oleh Mahasiswa (EDOM)"
            $table->decimal('target_value', 8, 2); // e.g. 3.50 or 85.00
            $table->decimal('realization_value', 8, 2); // e.g. 3.78 or 92.50
            $table->string('unit_measurement')->default('Skala 4.0'); // 'Skala 4.0', '%', 'Dokumen'
            $table->enum('status', ['melampaui', 'memenuhi', 'belum_memenuhi'])->default('memenuhi');
            $table->text('analysis_summary')->nullable(); // Analisis ketercapaian data
            $table->json('raw_metrics')->nullable(); // detail per mata kuliah / dosen jika ada
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('evaluation_records');
    }
};
