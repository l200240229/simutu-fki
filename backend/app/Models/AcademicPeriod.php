<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'academic_year',
        'semester',
        'start_date',
        'end_date',
        'status',
        'description',
    ];

    public function evaluationRecords()
    {
        return $this->hasMany(EvaluationRecord::class);
    }

    public function followUpActions()
    {
        return $this->hasMany(FollowUpAction::class);
    }

    public function reportVersions()
    {
        return $this->hasMany(ReportVersion::class);
    }
}
