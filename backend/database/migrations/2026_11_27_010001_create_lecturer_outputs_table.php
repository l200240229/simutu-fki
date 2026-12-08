<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('lecturer_outputs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_period_id')->constrained('academic_periods')->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('lecturer_name');
            $table->string('lecturer_email')->nullable();
            $table->string('unit'); // 6 Prodi FKI
            $table->enum('category', ['jurnal_sinta', 'prosiding', 'buku_isbn', 'haki'])->default('jurnal_sinta');
            $table->string('title');
            $table->string('publisher_or_venue');
            $table->string('identifier')->nullable(); // SINTA Rank / ISSN / ISBN / No HaKI
            $table->integer('year')->default(2026);
            $table->string('url_link')->nullable();
            $table->string('certificate_path')->nullable();
            $table->string('certificate_name')->nullable();
            $table->enum('status', ['diajukan', 'perlu_revisi', 'tervalidasi'])->default('diajukan');
            $table->text('validator_notes')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('lecturer_outputs');
    }
};
