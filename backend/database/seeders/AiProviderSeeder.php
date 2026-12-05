<?php

namespace Database\Seeders;

use App\Models\AiProvider;
use App\Models\AiModel;
use Illuminate\Database\Seeder;

class AiProviderSeeder extends Seeder
{
    public function run(): void
    {
        $provider = AiProvider::updateOrCreate(
            ['slug' => 'openai'],
            [
                'name' => 'OpenAI Image Provider',
                'driver_key' => 'openai',
                'api_key' => null,
                'endpoint_url' => null,
                'is_active' => true,
                'is_default' => true,
            ]
        );

        AiModel::updateOrCreate(
            [
                'ai_provider_id' => $provider->id,
                'model_key' => 'gpt-image-2.6-flare',
            ],
            [
                'name' => 'GPT Image 2.6 Flare',
                'description' => 'OpenAI image generation and editing model.',
                'is_active' => true,
                'is_default' => true,
                'sort_order' => 1,
            ]
        );
    }
}
