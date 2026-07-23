<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class InventoryService
{
    public function stockIn(Product $product, int $quantity, User $user, ?string $notes = null): StockMovement
    {
        return $this->adjust($product, $quantity, 'stock_in', $user, $notes);
    }

    public function stockOut(Product $product, int $quantity, User $user, ?string $notes = null): StockMovement
    {
        if ($product->quantity < $quantity) {
            throw new InvalidArgumentException('Insufficient stock available.');
        }

        return $this->adjust($product, -$quantity, 'stock_out', $user, $notes);
    }

    public function updateQuantity(Product $product, int $newQuantity, User $user, ?string $notes = null): StockMovement
    {
        $delta = $newQuantity - $product->quantity;

        return $this->adjust($product, $delta, 'adjustment', $user, $notes);
    }

    protected function adjust(
        Product $product,
        int $delta,
        string $type,
        User $user,
        ?string $notes = null
    ): StockMovement {
        return DB::transaction(function () use ($product, $delta, $type, $user, $notes) {
            $product = Product::query()->lockForUpdate()->findOrFail($product->id);

            $before = $product->quantity;
            $after = $before + $delta;

            if ($after < 0) {
                throw new InvalidArgumentException('Stock quantity cannot be negative.');
            }

            $product->update(['quantity' => $after]);

            Inventory::query()->updateOrCreate(
                ['product_id' => $product->id],
                ['quantity' => $after]
            );

            return StockMovement::query()->create([
                'product_id' => $product->id,
                'user_id' => $user->id,
                'type' => $type,
                'quantity_changed' => abs($delta),
                'quantity_before' => $before,
                'quantity_after' => $after,
                'notes' => $notes,
            ]);
        });
    }
}
