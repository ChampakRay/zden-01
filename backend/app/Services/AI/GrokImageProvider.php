<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class GrokImageProvider implements ImageGenerationProvider
{
    public function generate(
        string $prompt,
        array $referenceImages = [],
        ?string $aspectRatio = null,
        array $options = []
    ): array {
        try {
            $apiKey = config('services.grok.api_key');

            if (!$apiKey) {
                throw new RuntimeException(
                    'Grok API key is not configured.'
                );
            }

            $model = $options['model'] ?? 'aurora';

            /*
             * xAI image generation endpoint.
             * Compatible with OpenAI images API format.
             */
            $url = 'https://api.x.ai/v1/images/generations';

            $requestBody = [
                'model'           => $model,
                'prompt'          => $prompt,
                'n'               => 1,
                'response_format' => 'b64_json',
            ];

            /*
             * Aurora supports a quality parameter.
             * Map our output_quality to xAI's quality values.
             */
            $outputQuality = $options['output_quality'] ?? 'high';

            $requestBody['quality'] = match ($outputQuality) {
                'standard' => 'medium',
                default    => 'high',
            };

            /*
             * Note: xAI Aurora does not currently support
             * reference image editing via API. If a reference image
             * is passed, we include its description in the prompt
             * so the intent is still communicated.
             */
            if (!empty($referenceImages)) {
                $requestBody['prompt'] =
                    $prompt .
                    ' (Style reference image provided by user.)';
            }

            $response = Http::withToken($apiKey)
                ->timeout(180)
                ->post($url, $requestBody);

            if (!$response->successful()) {
                $message = $response->json('error.message')
                    ?? $response->json('error')
                    ?? $response->body()
                    ?? 'Grok image generation failed.';

                throw new RuntimeException(
                    is_string($message)
                        ? $message
                        : 'Grok image generation failed.'
                );
            }

            $b64Image = $response->json('data.0.b64_json');

            if (!is_string($b64Image) || empty($b64Image)) {
                throw new RuntimeException(
                    'Grok did not return an image.'
                );
            }

            $imageData = base64_decode($b64Image, true);

            if ($imageData === false) {
                throw new RuntimeException(
                    'Failed to decode the generated image from Grok.'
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
}
