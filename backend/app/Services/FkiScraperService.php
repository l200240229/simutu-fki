<?php

namespace App\Services;

use App\Models\User;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class FkiScraperService
{
    /**
     * Fetch real lecturers from the official fki.ums.ac.id page
     */
    public function syncLecturersFromWebsite()
    {
        $client = new Client([
            'verify' => false,
            'timeout' => 15,
        ]);

        $response = $client->get('https://fki.ums.ac.id/wp-json/wp/v2/pages/39');
        $body = json_decode($response->getBody(), true);

        if (!isset($body['content']['rendered'])) {
            throw new \Exception('Gagal membaca konten halaman direktori dosen fki.ums.ac.id');
        }

        preg_match_all('/<h3 class="dosen-name">([^<]+)<\/h3>/', $body['content']['rendered'], $matches);

        $lecturerNames = $matches[1] ?? [];
        $syncedCount = 0;
        $lecturersList = [];

        foreach ($lecturerNames as $rawName) {
            $name = trim(html_entity_decode($rawName));
            if (empty($name)) continue;

            // Tentukan Unit (Teknik Informatika vs Ilmu Komunikasi)
            $unit = $this->detectUnitFromName($name);

            // Generate clean email
            $slug = Str::slug(explode(',', $name)[0]);
            $email = $slug . '@ums.ac.id';

            // Cek apakah user sudah ada
            $user = User::where('name', 'like', '%' . explode(',', $name)[0] . '%')
                ->orWhere('email', $email)
                ->first();

            if (!$user) {
                // Generate NIDN dummy/increment jika belum ada
                $randomNidn = '06' . rand(10000000, 99999999);
                $user = User::create([
                    'name' => $name,
                    'email' => $email,
                    'password' => Hash::make('password'),
                    'role' => 'dosen',
                    'unit' => $unit,
                    'nip_nidn' => $randomNidn,
                    'status' => 'aktif',
                ]);
            } else {
                // Perbarui nama lengkap, jaga agar role pimpinan & unit khusus tidak tertimpa
                $updateData = ['name' => $name];
                if (!in_array($user->role, ['fki_leader', 'prodi_leader', 'auditor', 'admin'])) {
                    $updateData['unit'] = $unit;
                }
                $user->update($updateData);
            }

            $syncedCount++;
            $lecturersList[] = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'unit' => $user->unit,
                'role' => $user->role,
            ];
        }

        return [
            'total_synced' => $syncedCount,
            'source_url' => 'https://fki.ums.ac.id/dosen/',
            'lecturers' => $lecturersList,
        ];
    }

    private function detectUnitFromName($name)
    {
        $ilkomKeywords = [
            'S.I.Kom', 'M.I.Kom', 'M.Sn', 'S.Sos', 'M.Si', 'Komunikasi', 'Joko Sutarso',
            'Sidiq Setyawan', 'Dian Purworini', 'Yudha Wirawanda', 'Vinisa', 'Agus Triyono',
            'Rina Sari Kusuma', 'Palupi', 'Nur Latifah', 'Nieldya', 'Ahmada Auliya',
            'Rona Rizkhy', 'Arif Surya', 'Riski Apriliani', 'Lelita', 'Andika Sanjaya',
            'Mulia Ramdhan', 'Zukhrofa', 'Zamroatul'
        ];

        foreach ($ilkomKeywords as $kw) {
            if (stripos($name, $kw) !== false) {
                return 'Ilmu Komunikasi';
            }
        }

        return 'Teknik Informatika';
    }
}
