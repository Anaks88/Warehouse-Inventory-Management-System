<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StockMovementRequest;
use App\Http\Requests\UpdateStockRequest;
use App\Http\Resources\InventoryResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\StockMovementResource;
use App\Models\Inventory;
use App\Models\Product;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use InvalidArgumentException;

class InventoryController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        if (! $request->user()->hasPermission('view_inventory')
            && ! $request->user()->hasPermission('manage_inventory')) {
            abort(403);
        }

        $inventory = Inventory::query()
            ->with(['product.category'])
            ->when($request->search, function ($q, $search) {
                $q->whereHas('product', function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->when($request->boolean('low_stock'), function ($q) {
                $q->whereHas('product', function ($query) {
                    $query->whereColumn('products.quantity', '<=', 'products.minimum_stock_level');
                });
            })
            ->latest('updated_at')
            ->paginate($request->integer('per_page', 10));

        return InventoryResource::collection($inventory);
    }

    public function stockIn(StockMovementRequest $request): JsonResponse
    {
        if (! $request->user()->hasPermission('manage_inventory')
            && ! $request->user()->hasPermission('manage_stock_movement')
            && ! $request->user()->hasPermission('update_stock')) {
            abort(403);
        }

        $product = Product::query()->findOrFail($request->product_id);

        try {
            $movement = $this->inventoryService->stockIn(
                $product,
                $request->integer('quantity'),
                $request->user(),
                $request->notes
            );
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'Stock added successfully.',
            'data' => new StockMovementResource($movement->load(['product', 'user'])),
            'product' => new ProductResource($product->fresh(['category', 'supplier'])),
        ]);
    }

    public function stockOut(StockMovementRequest $request): JsonResponse
    {
        if (! $request->user()->hasPermission('manage_inventory')
            && ! $request->user()->hasPermission('manage_stock_movement')
            && ! $request->user()->hasPermission('update_stock')) {
            abort(403);
        }

        $product = Product::query()->findOrFail($request->product_id);

        try {
            $movement = $this->inventoryService->stockOut(
                $product,
                $request->integer('quantity'),
                $request->user(),
                $request->notes
            );
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'Stock removed successfully.',
            'data' => new StockMovementResource($movement->load(['product', 'user'])),
            'product' => new ProductResource($product->fresh(['category', 'supplier'])),
        ]);
    }

    public function updateQuantity(UpdateStockRequest $request): JsonResponse
    {
        if (! $request->user()->hasPermission('manage_inventory')
            && ! $request->user()->hasPermission('update_stock')) {
            abort(403);
        }

        $product = Product::query()->findOrFail($request->product_id);

        try {
            $movement = $this->inventoryService->updateQuantity(
                $product,
                $request->integer('quantity'),
                $request->user(),
                $request->notes
            );
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'message' => 'Stock quantity updated successfully.',
            'data' => new StockMovementResource($movement->load(['product', 'user'])),
            'product' => new ProductResource($product->fresh(['category', 'supplier'])),
        ]);
    }
}
