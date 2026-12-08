<?php

use App\Http\Controllers\Api\AcademicPeriodController;
use App\Http\Controllers\Api\AiReportGeneratorController;
use App\Http\Controllers\Api\ApiIntegrationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClassLectureController;
use App\Http\Controllers\Api\EvaluationRecordController;
use App\Http\Controllers\Api\FollowUpActionController;
use App\Http\Controllers\Api\LecturerOutputController;
use App\Http\Controllers\Api\ReportVersionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes for Sistem Monitoring & Evaluasi Mutu FKI UMS
|--------------------------------------------------------------------------
*/

// Authentication
Route::post('/login', [AuthController::class, 'login']);
Route::post('/change-password', [AuthController::class, 'changePassword']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/user/change-password', [AuthController::class, 'changePassword']);
});

// Mock Campus API for Testing
Route::get('/mock-campus-api/{source}', [ApiIntegrationController::class, 'mockCampusApi']);

// Public / Semi-public API
Route::prefix('v1')->group(function () {
    // Users Management
    Route::apiResource('users', UserController::class);

    // Academic Periods
    Route::get('academic-periods/active', [AcademicPeriodController::class, 'active']);
    Route::apiResource('academic-periods', AcademicPeriodController::class);

    // Evaluation Records (Data Pengolahan & Monev)
    Route::get('evaluations/summary', [EvaluationRecordController::class, 'summary']);
    Route::apiResource('evaluations', EvaluationRecordController::class);

    // Follow Up Actions (Form Evaluasi & Tindak Lanjut / RTL)
    Route::post('follow-ups/{id}/verify', [FollowUpActionController::class, 'verify']);
    Route::post('follow-ups/{id}/evidence', [FollowUpActionController::class, 'uploadEvidence']);
    Route::get('follow-ups/{id}/evidence/{type}', [FollowUpActionController::class, 'downloadEvidence']);
    Route::apiResource('follow-ups', FollowUpActionController::class);

    // Lecturer Outputs (Validasi Luaran Dosen: SINTA, Prosiding, Buku ISBN, HaKI)
    Route::post('lecturer-outputs/{id}/validate', [LecturerOutputController::class, 'validateOutput']);
    Route::get('lecturer-outputs/{id}/certificate', [LecturerOutputController::class, 'downloadCertificate']);
    Route::apiResource('lecturer-outputs', LecturerOutputController::class);

    // Report Versions (Generate & Versi Laporan per Periode)
    Route::post('reports/{id}/status', [ReportVersionController::class, 'updateStatus']);
    Route::apiResource('reports', ReportVersionController::class);

    // AI Report Generator (Ekstrak Laporan UNIV SIMKINTT + Generate Narasi AI + Export DOCX Template)
    Route::get('ai-reports', [AiReportGeneratorController::class, 'index']);
    Route::post('ai-reports/extract-pdf', [AiReportGeneratorController::class, 'extractUnivPdf']);
    Route::post('ai-reports/generate-narratives', [AiReportGeneratorController::class, 'generateNarratives']);
    Route::post('ai-reports/export-docx', [AiReportGeneratorController::class, 'exportDocx']);
    Route::get('ai-reports/{id}/download', [AiReportGeneratorController::class, 'downloadDocx']);
    Route::delete('ai-reports/{id}', [AiReportGeneratorController::class, 'destroy']);

    // API Integrations (Koneksi API sistem lain)
    Route::post('sync/lecturers', [ApiIntegrationController::class, 'syncLecturers']);
    Route::post('integrations/{id}/sync', [ApiIntegrationController::class, 'sync']);
    Route::post('integrations/{id}/test', [ApiIntegrationController::class, 'testConnection']);
    Route::apiResource('integrations', ApiIntegrationController::class);

    // Class Lectures & EDOM (Data Perkuliahan STAR UMS & Rekap EDOM)
    Route::get('lectures/summary', [ClassLectureController::class, 'summary']);
    Route::post('lectures/sync-star', [ClassLectureController::class, 'syncFromStar']);
    Route::post('lectures/import-excel', [ClassLectureController::class, 'importExcel']);
    Route::apiResource('lectures', ClassLectureController::class);
});
