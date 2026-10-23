@echo off
echo =========================================================================
echo    SISTEM MONITORING & EVALUASI PENJAMINAN MUTU FKI UMS
echo    Fakultas Komunikasi dan Informatika - Universitas Muhammadiyah Surakarta
echo =========================================================================
echo.
echo [1/2] Menjalankan Backend (Laravel API di http://127.0.0.1:8000)...
start "Backend Laravel API" powershell -NoExit -Command "cd backend; php artisan serve --port=8000"

echo [2/2] Menjalankan Frontend (React + Vite di http://localhost:5173)...
start "Frontend Vite React" powershell -NoExit -Command "cd frontend; npm run dev"

echo.
echo Server berhasil dijalankan!
echo - Akses Frontend: http://localhost:5173
echo - Akses Backend API: http://127.0.0.1:8000/api
echo.
echo Tekan sembarang tombol untuk menutup jendela launcher ini.
pause > nul
