<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApiIntegration extends Model
{
    use HasFactory;

    protected $fillable = [
        'system_key',
        'system_name',
        'endpoint_url',
        'auth_type',
        'api_token',
        'sync_mode',
        'status',
        'last_synced_at',
        'total_records_synced',
        'last_response_summary',
        'notes',
    ];

    protected $casts = [
        'last_synced_at' => 'datetime',
        'last_response_summary' => 'array',
    ];
}
