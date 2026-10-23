<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClassLecture extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'course_code',
        'course_name',
        'unit',
        'class_name',
        'lecturer_name',
        'sks',
        'total_students',
        'sessions_held',
        'rps_compliance_pct',
        'edom_score',
        'average_final_grade',
        'passing_rate_pct',
        'source',
    ];

    protected $casts = [
        'sks' => 'integer',
        'total_students' => 'integer',
        'sessions_held' => 'integer',
        'rps_compliance_pct' => 'float',
        'edom_score' => 'float',
        'average_final_grade' => 'float',
        'passing_rate_pct' => 'float',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }
}
