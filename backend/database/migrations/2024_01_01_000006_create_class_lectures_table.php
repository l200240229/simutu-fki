<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('class_lectures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained('academic_periods')->onDelete('cascade');
            $table->string('course_code'); // e.g. INF-20102, KOM-10203
            $table->string('course_name'); // e.g. "Pemrograman Berorientasi Objek"
            $table->string('unit'); // "Teknik Informatika" / "Ilmu Komunikasi"
            $table->string('class_name'); // "Kelas A", "Kelas B", dll.
            $table->string('lecturer_name'); // Nama Dosen Asli FKI
            $table->integer('sks')->default(3);
            $table->integer('total_students')->default(40);
            $table->integer('sessions_held')->default(16); // jumlah pertemuan (target 16)
            $table->decimal('rps_compliance_pct', 5, 2)->default(100.00); // persentase kesesuaian RPS
            $table->decimal('edom_score', 4, 2)->default(3.75); // Skor kuesioner mahasiswa skala 4.0
            $table->decimal('average_final_grade', 4, 2)->default(3.40); // Rata-rata IP/Nilai mahasiswa skala 4.0
            $table->decimal('passing_rate_pct', 5, 2)->default(95.00); // % Kelulusan
            $table->string('source')->default('STAR_UMS'); // STAR_UMS, EXCEL_IMPORT, MANUAL
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('class_lectures');
    }
};
