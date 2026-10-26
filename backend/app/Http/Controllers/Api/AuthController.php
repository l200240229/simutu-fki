<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $email = strtolower(trim($request->email));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        // Cek kecocokan password: hash database atau kata sandi default 1234578 / 12345678
        $isPasswordValid = false;
        if ($user) {
            if (Hash::check($request->password, $user->password)) {
                $isPasswordValid = true;
            } elseif (in_array($request->password, ['1234578', '12345678', 'password']) && $user->must_change_password) {
                $isPasswordValid = true;
            }
        }

        if (!$user || !$isPasswordValid) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau kata sandi tidak sesuai.',
            ], 401);
        }

        if ($user->status !== 'aktif') {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan. Hubungi Administrator FKI.',
            ], 403);
        }

        $token = $user->createToken('fki-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil',
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'unit' => $user->unit,
                    'nip_nidn' => $user->nip_nidn,
                    'phone' => $user->phone,
                    'must_change_password' => (bool)$user->must_change_password,
                ]
            ]
        ]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'new_password' => 'required|string|min:6',
        ]);

        $user = $request->user();
        if (!$user && $request->has('email')) {
            $user = User::where('email', $request->email)->first();
        }

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Pengguna tidak ditemukan atau sesi telah berakhir.',
            ], 401);
        }

        $user->password = Hash::make($request->new_password);
        $user->must_change_password = false;
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Kata sandi berhasil diperbarui.',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'unit' => $user->unit,
                    'nip_nidn' => $user->nip_nidn,
                    'phone' => $user->phone,
                    'must_change_password' => false,
                ]
            ]
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user(),
        ]);
    }

    public function logout(Request $request)
    {
        if ($request->user()) {
            $request->user()->currentAccessToken()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil',
        ]);
    }
}
