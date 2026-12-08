<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FollowUpAction extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'evaluation_record_id',
        'unit',
        'title',
        'findings_root_cause',
        'action_plan',
        'pic',
        'target_completion_date',
        'status',
        'progress_notes',
        'midterm_report_path',
        'midterm_report_name',
        'final_report_path',
        'final_report_name',
        'verification_feedback',
        'rubric_scores',
        'rubric_total_score',
        'audit_recommendation',
        'created_by',
        'verified_by',
        'verified_at',
    ];

    protected $casts = [
        'target_completion_date' => 'date',
        'verified_at' => 'datetime',
        'rubric_scores' => 'array',
        'rubric_total_score' => 'float',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function evaluationRecord()
    {
        return $this->belongsTo(EvaluationRecord::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
