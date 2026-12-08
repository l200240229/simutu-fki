<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LecturerOutput extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_period_id',
        'user_id',
        'lecturer_name',
        'lecturer_email',
        'unit',
        'category',
        'title',
        'publisher_or_venue',
        'identifier',
        'year',
        'url_link',
        'certificate_path',
        'certificate_name',
        'status',
        'validator_notes',
        'validated_by',
        'validated_at',
    ];

    protected $casts = [
        'year' => 'integer',
        'validated_at' => 'datetime',
    ];

    public function academicPeriod()
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }
}
