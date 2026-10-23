<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('academic_periods', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // e.g. 2024/2025-GASAL
            $table->string('name'); // e.g. Semester Gasal 2024/2025
            $table->string('academic_year'); // e.g. 2024/2025
            $table->enum('semester', ['Gasal', 'Genap']);
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->enum('status', ['aktif', 'selesai', 'arsip'])->default('aktif');
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('academic_periods');
    }
};
