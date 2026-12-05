<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\PromptSuggestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class PromptSuggestionController extends Controller
{
    public function __construct(
        private PromptSuggestionService $promptSuggestionService
    ) {
    }

    public function suggest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => [
                'required',
                'integer',
                'exists:products,id',
            ],

            'prompt' => [
                'required',
                'string',
                'min:3',
                'max:2000',
            ],
        ]);

        $product = Product::findOrFail($validated['product_id']);

        try {
            $suggestions = $this->promptSuggestionService->suggest(
                $product,
                $validated['prompt']
            );
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Could not generate suggestions right now. Please try again.',
            ], 503);
        }

        return response()->json([
            'suggestions' => $suggestions,
        ]);
    }
}
