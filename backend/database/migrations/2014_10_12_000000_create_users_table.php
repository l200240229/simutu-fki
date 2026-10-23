<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('role')->default('dosen'); // admin, fki_leader, prodi_leader, auditor, dosen
            $table->string('unit')->default('FKI'); // FKI, Teknik Informatika, Ilmu Komunikasi
            $table->string('nip_nidn')->nullable();
            $table->string('phone')->nullable();
            $table->string('status')->default('aktif'); // aktif, nonaktif
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('users');
    }
};
