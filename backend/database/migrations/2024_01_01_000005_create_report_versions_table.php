<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('report_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained('academic_periods')->onDelete('cascade');
            $table->string('unit'); // 'Teknik Informatika', 'Ilmu Komunikasi', 'Fakultas FKI'
            $table->string('report_type'); // 'Monev Pembelajaran', 'Audit Mutu Internal (AMI)', 'Evaluasi EDOM & Kepuasan', 'Rekapitulasi RTL Mutu'
            $table->string('version_tag'); // e.g. 'v1.0', 'v1.1-Revisi', 'v2.0-Final'
            $table->string('title');
            $table->text('summary')->nullable();
            $table->json('statistics_data')->nullable(); // snapshot metrics
            $table->enum('status', ['draft', 'diajukan_ke_gjm', 'disahkan_dekan', 'arsip'])->default('draft');
            $table->string('signed_by_name')->nullable(); // e.g. "Dekan Fakultas Komunikasi dan Informatika"
            $table->timestamp('signed_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('report_versions');
    }
};
