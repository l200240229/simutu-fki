<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('api_integrations', function (Blueprint $table) {
            $table->text('api_token')->nullable()->after('auth_type');
            $table->string('sync_mode')->default('hybrid')->after('api_token'); // hybrid, live_only, catalog_only
        });
    }

    public function down()
    {
        Schema::table('api_integrations', function (Blueprint $table) {
            $table->dropColumn(['api_token', 'sync_mode']);
        });
    }
};
