<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RatingResource;
use App\Models\Rating;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    public function index(Request $request)
    {
        $ratings = Rating::with('media')
            ->where('user_id', auth('api')->id())
            ->latest()
            ->get();

        return RatingResource::collection($ratings);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'media_id' => 'required|exists:media,id',
            'score'    => 'required|integer|between:1,5',
            'review'   => 'nullable|string|max:1000',
        ], [
            'media_id.required' => 'Media wajib dipilih.',
            'media_id.exists'   => 'Media tidak ditemukan.',
            'score.required'    => 'Nilai rating wajib diisi.',
            'score.integer'     => 'Nilai rating harus berupa bilangan bulat.',
            'score.between'     => 'Nilai rating harus di antara 1 sampai 5.',
        ]);

        $userId = auth('api')->id();

        $exists = Rating::where('user_id', $userId)
            ->where('media_id', $validated['media_id'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Kamu sudah memberikan rating untuk media ini. Silakan ubah rating yang ada.'
            ], 409);
        }

        $rating = Rating::create([
            'user_id'  => $userId,
            'media_id' => $validated['media_id'],
            'score'    => $validated['score'],
            'review'   => $validated['review'] ?? null,
        ]);

        $rating->load('media');

        return (new RatingResource($rating))
            ->additional(['message' => 'Rating berhasil ditambahkan.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, Rating $rating)
    {
        if ($rating->user_id !== auth('api')->id()) {
            return response()->json([
                'message' => 'Kamu tidak memiliki izin untuk mengubah rating ini.'
            ], 403);
        }

        $validated = $request->validate([
            'score'  => 'required|integer|between:1,5',
            'review' => 'nullable|string|max:1000',
        ], [
            'score.required' => 'Nilai rating wajib diisi.',
            'score.integer'  => 'Nilai rating harus berupa bilangan bulat.',
            'score.between'  => 'Nilai rating harus di antara 1 sampai 5.',
        ]);

        $rating->update([
            'score'  => $validated['score'],
            'review' => array_key_exists('review', $validated) ? $validated['review'] : $rating->review,
        ]);

        $rating->load('media');

        return (new RatingResource($rating))
            ->additional(['message' => 'Rating berhasil diperbarui.']);
    }

    public function destroy(Rating $rating)
    {
        if ($rating->user_id !== auth('api')->id()) {
            return response()->json([
                'message' => 'Kamu tidak memiliki izin untuk menghapus rating ini.'
            ], 403);
        }

        $rating->delete();

        return response()->json([
            'message' => 'Rating berhasil dihapus.'
        ]);
    }
}
