<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class PricingController extends Controller
{
    public function __construct(
        protected PricingService $pricingService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $interval = $request->query('interval', 'monthly');

        if (!in_array($interval, ['monthly', 'annual'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid billing interval. Use monthly or annual.',
            ], 422);
        }

        try {
            $data = $this->pricingService->getPricingData($interval);

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
        } catch (InvalidArgumentException $exception) {
            return response()->json([
                'success' => false,
                'message' => $exception->getMessage(),
            ], 422);
        }
    }
}
