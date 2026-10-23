<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EvaluationRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'unit',
        'category',
        'indicator_code',
        'indicator_name',
        'target_value',
        'realization_value',
        'unit_measurement',
        'status',
        'analysis_summary',
        'raw_metrics',
    ];

    protected $casts = [
        'target_value' => 'float',
        'realization_value' => 'float',
        'raw_metrics' => 'array',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function followUpAction()
    {
        return $this->hasOne(FollowUpAction::class);
    }
}
