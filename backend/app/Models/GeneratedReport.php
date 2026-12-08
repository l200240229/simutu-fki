<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GeneratedReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'user_id',
        'unit',
        'report_type',
        'title',
        'source_filename',
        'source_pdf_path',
        'extracted_metrics',
        'extracted_sections',
        'ai_provider',
        'ai_model',
        'generated_narratives',
        'docx_path',
        'status',
    ];

    protected $casts = [
        'extracted_metrics' => 'array',
        'extracted_sections' => 'array',
        'generated_narratives' => 'array',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
