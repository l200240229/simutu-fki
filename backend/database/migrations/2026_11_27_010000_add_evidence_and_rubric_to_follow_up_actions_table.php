<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('follow_up_actions', function (Blueprint $table) {
            $table->string('midterm_report_path')->nullable()->after('progress_notes');
            $table->string('midterm_report_name')->nullable()->after('midterm_report_path');
            $table->string('final_report_path')->nullable()->after('midterm_report_name');
            $table->string('final_report_name')->nullable()->after('final_report_path');
            $table->json('rubric_scores')->nullable()->after('verification_feedback');
            $table->decimal('rubric_total_score', 5, 2)->nullable()->after('rubric_scores');
            $table->string('audit_recommendation')->nullable()->after('rubric_total_score');
        });
    }

    public function down()
    {
        Schema::table('follow_up_actions', function (Blueprint $table) {
            $table->dropColumn([
                'midterm_report_path',
                'midterm_report_name',
                'final_report_path',
                'final_report_name',
                'rubric_scores',
                'rubric_total_score',
                'audit_recommendation',
            ]);
        });
    }
};
