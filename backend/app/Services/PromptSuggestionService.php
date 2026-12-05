<?php

namespace App\Services;

use App\Models\Product;
use OpenAI\Laravel\Facades\OpenAI;
use RuntimeException;

class PromptSuggestionService
{
    /**
     * @return array<int, string>
     */
    public function suggest(Product $product, string $draftPrompt): array
    {
        $systemPrompt = <<<PROMPT
            You are a prompt-writing assistant for an AI product image
            generator. The user is creating a product photo for the
            category "{$product->name}". Given their rough draft prompt,
            rewrite it into 4 improved, more detailed variations that
            would produce better, more professional product photography
            results. Each variation should specify things like lighting,
            camera angle, background, and composition where relevant.

            Respond ONLY with valid JSON in this exact shape, nothing else:
            {"suggestions": ["variation 1", "variation 2", "variation 3", "variation 4"]}
            PROMPT;

        $response = OpenAI::chat()->create([
            'model' => 'gpt-4o-mini',
            'response_format' => ['type' => 'json_object'],
            'messages' => [
                [
                    'role' => 'system',
                    'content' => $systemPrompt,
                ],
                [
                    'role' => 'user',
                    'content' => $draftPrompt,
                ],
            ],
            'temperature' => 0.8,
        ]);

        $content = $response->choices[0]->message->content ?? null;

        if (!$content) {
            throw new RuntimeException(
                'No response received from the suggestion model.'
            );
        }

        $decoded = json_decode($content, true);

        if (
            !is_array($decoded)
            || !isset($decoded['suggestions'])
            || !is_array($decoded['suggestions'])
        ) {
            throw new RuntimeException(
                'Unexpected response format from the suggestion model.'
            );
        }

        return array_values(
            array_filter(
                array_map('strval', $decoded['suggestions'])
            )
        );
    }
}
