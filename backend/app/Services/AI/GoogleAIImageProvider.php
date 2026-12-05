<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class GoogleAIImageProvider implements ImageGenerationProvider
{
    public function generate(
        string $prompt,
        array $referenceImages = [],
        ?string $aspectRatio = null,
        array $options = []
    ): array {
        try {
            $apiKey = config('services.google_ai.api_key');

            if (!$apiKey) {
                throw new RuntimeException(
                    'Google AI Studio API key is not configured.'
                );
            }

            /*
             * This account's key only has access to Gemini's native
             * image generation models (generateContent), not the older
             * standalone Imagen predict API. Default to a stable,
             * non-preview model.
             */
            $model = $options['model'] ?? 'gemini-3-pro-image';

            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

            $parts = [
                ['text' => $prompt],
            ];

            /*
             * If a reference image is provided, include it inline so the
             * model can use it for editing/style-matching.
             */
            if (!empty($referenceImages)) {
                $referenceImage = $referenceImages[0];
                $path = $referenceImage['path'] ?? null;

                if (!$path) {
                    throw new RuntimeException(
                        'Reference image path is missing.'
                    );
                }

                $fullPath = storage_path('app/public/' . $path);

                if (!is_file($fullPath)) {
                    throw new RuntimeException(
                        "Reference image not found: {$path}"
                    );
                }

                $imageData = file_get_contents($fullPath);

                if ($imageData === false) {
                    throw new RuntimeException(
                        'Unable to read the reference image.'
                    );
                }

                $mimeType = $referenceImage['mime_type'] ?? 'image/jpeg';

                $parts[] = [
                    'inlineData' => [
                        'mimeType' => $mimeType,
                        'data'     => base64_encode($imageData),
                    ],
                ];
            }

            $requestBody = [
                'contents' => [
                    ['parts' => $parts],
                ],
                'generationConfig' => [
                    'responseModalities' => ['IMAGE'],
                    'imageConfig' => [
                        'aspectRatio' => $this->resolveAspectRatio($aspectRatio),
                    ],
                ],
            ];

            $response = Http::withHeaders([
                'x-goog-api-key' => $apiKey,
            ])
                ->timeout(180)
                ->post($url, $requestBody);

            if (!$response->successful()) {
                $message = $response->json('error.message')
                    ?? $response->body()
                    ?? 'Google AI image generation failed.';

                throw new RuntimeException(
                    is_string($message)
                        ? $message
                        : 'Google AI image generation failed.'
                );
            }

            /*
             * Gemini image models return the image as inlineData inside
             * one of the response parts, not as a top-level prediction.
             */
            $parts = $response->json('candidates.0.content.parts', []);

            $imagePart = collect($parts)->first(
                fn ($part) => isset($part['inlineData']['data'])
            );

            if (!$imagePart) {
                throw new RuntimeException(
                    'Google AI did not return an image. It may have returned only text — try rephrasing the prompt.'
                );
            }

            $b64Image = $imagePart['inlineData']['data'];
            $imageData = base64_decode($b64Image, true);

            if ($imageData === false) {
                throw new RuntimeException(
                    'Failed to decode the generated image.'
                );
            }

            $outputPath =
                'generated-images/' .
                uniqid('', true) .
                '.png';

            Storage::disk('public')->put($outputPath, $imageData);

            return [
                'success'           => true,
                'output_image_path' => $outputPath,
            ];
        } catch (\Throwable $exception) {
            return [
                'success' => false,
                'message' => $exception->getMessage(),
            ];
        }
    }

    private function resolveAspectRatio(?string $aspectRatio): string
    {
        return match ($aspectRatio) {
            '16:9'  => '16:9',
            '9:16'  => '9:16',
            '4:3'   => '4:3',
            '3:4'   => '3:4',
            default => '1:1',
        };
    }
}
