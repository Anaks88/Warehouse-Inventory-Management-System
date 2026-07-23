<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\StockMovementResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        if (! $request->user()->hasPermission('view_dashboard')
            && ! $request->user()->hasPermission('view_inventory')) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $lowStockProducts = Product::query()
            ->with('category')
            ->whereColumn('quantity', '<=', 'minimum_stock_level')
            ->orderBy('quantity')
            ->limit(10)
            ->get();

        $recentMovements = StockMovement::query()
            ->with(['product', 'user'])
            ->latest()
            ->limit(10)
            ->get();

        return response()->json([
            'stats' => [
                'total_products' => Product::query()->count(),
                'total_categories' => Category::query()->count(),
                'total_stock' => (int) Product::query()->sum('quantity'),
                'low_stock_count' => Product::query()
                    ->whereColumn('quantity', '<=', 'minimum_stock_level')
                    ->count(),
            ],
            'low_stock_products' => ProductResource::collection($lowStockProducts),
            'recent_stock_activities' => StockMovementResource::collection($recentMovements),
            'categories' => CategoryResource::collection(
                Category::query()->withCount('products')->orderBy('name')->get()
            ),
        ]);
    }
}
