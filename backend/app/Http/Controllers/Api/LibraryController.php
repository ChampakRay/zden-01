<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LibraryImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LibraryController extends Controller
{
    /**
     * Get all Library images.
     */
    public function index()
    {
        $images = LibraryImage::latest()
            ->get()
            ->map(function ($image) {
                return [
                    'id' => $image->id,
                    'original_filename' => $image->original_filename,
                    'path' => $image->file_path,
                    'category' => $image->category,
                    'mime_type' => $image->mime_type,
                    'size_bytes' => $image->size_bytes,
                    'url' => asset('storage/' . $image->file_path),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $images,
        ]);
    }

    public function download(LibraryImage $image)
{
    $fullPath = storage_path(
        'app/public/' . $image->file_path
    );

    if (!is_file($fullPath)) {
        abort(404, 'Library image not found.');
    }

    return response()->download(
        $fullPath,
        $image->original_filename
    );
}

    public function destroy(Request $request, LibraryImage $image)
    {
        // Only admins can delete Library images.
        abort_unless(
            $request->user()->role === 'admin',
            403,
            'Only administrators can delete Library images.'
        );

        // Delete the physical image from storage.
        Storage::disk('public')->delete($image->file_path);

        // Delete the database record.
        $image->delete();

        return response()->json([
            'success' => true,
            'message' => 'Library image deleted successfully.',
        ]);
    }

    /**
     * Upload multiple images to the Library.
     */
    public function store(Request $request)
    {
        // Only admins can upload Library images.
        abort_unless(
            $request->user()->role === 'admin',
            403,
            'Only administrators can upload Library images.'
        );

        $validated = $request->validate([
            'category' => [
                'required',
                'in:mugs,tshirts,pillows,keychains',
            ],
            'images' => [
                'required',
                'array',
                'size:1',
            ],
            'images.*' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:10240',
            ],
        ]);

        $uploadedImages = [];

        foreach ($validated['images'] as $file) {
            $path = $file->store(
                'library/' . $validated['category'],
                'public'
            );

            $image = LibraryImage::create([
                'original_filename' => $file->getClientOriginalName(),
                'file_path' => $path,
                'category' => $validated['category'],
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $file->getSize(),
                'uploaded_by' => $request->user()->id,
            ]);

            $uploadedImages[] = [
                'id' => $image->id,
                'original_filename' => $image->original_filename,
                'path' => $image->file_path,
                'category' => $image->category,
                'mime_type' => $image->mime_type,
                'size_bytes' => $image->size_bytes,
                'url' => asset('storage/' . $image->file_path),
            ];
        }

        return response()->json([
            'success' => true,
            'message' => 'Images uploaded successfully.',
            'data' => $uploadedImages,
        ], 201);
    }
}
