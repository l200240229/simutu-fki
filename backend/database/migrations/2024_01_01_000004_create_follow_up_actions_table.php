<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('follow_up_actions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained('academic_periods')->onDelete('cascade');
            $table->foreignId('evaluation_record_id')->nullable()->constrained('evaluation_records')->onDelete('set null');
            $table->string('unit'); // 'Teknik Informatika', 'Ilmu Komunikasi', 'Fakultas FKI'
            $table->string('title'); // Judul Masalah / Indikator
            $table->text('findings_root_cause'); // Temuan Evaluasi & Akar Masalah
            $table->text('action_plan'); // Rencana Tindak Lanjut (RTL) yang akan dilakukan
            $table->string('pic'); // Penanggung Jawab (e.g. "Kaprodi Informatika", "Kepala Lab Komputer", "GJM FKI")
            $table->date('target_completion_date'); // Target Batas Waktu Penyelesaian
            $table->enum('status', ['draft', 'diajukan', 'sedang_berjalan', 'selesai', 'terverifikasi'])->default('diajukan');
            $table->text('progress_notes')->nullable(); // Realisasi tindak lanjut
            $table->text('verification_feedback')->nullable(); // Catatan feedback / persetujuan dari GJM / Dekanat
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('verified_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('follow_up_actions');
    }
};
