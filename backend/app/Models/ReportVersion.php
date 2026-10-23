<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReportVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'unit',
        'report_type',
        'version_tag',
        'title',
        'summary',
        'statistics_data',
        'status',
        'signed_by_name',
        'signed_at',
        'created_by',
    ];

    protected $casts = [
        'statistics_data' => 'array',
        'signed_at' => 'datetime',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
