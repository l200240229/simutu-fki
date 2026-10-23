<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('api_integrations', function (Blueprint $table) {
            $table->id();
            $table->string('system_key'); // STAR_UMS, EDOM_PORTAL, SURVEI_KEPUASAN, KEUANGAN_UMS
            $table->string('system_name'); // e.g. "STAR UMS (Sistem Akademik)", "Portal EDOM Mahasiswa"
            $table->string('endpoint_url');
            $table->string('auth_type')->default('bearer'); // bearer, api_key, basic, none
            $table->string('status')->default('connected'); // connected, error, pending
            $table->timestamp('last_synced_at')->nullable();
            $table->integer('total_records_synced')->default(0);
            $table->json('last_response_summary')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('api_integrations');
    }
};
