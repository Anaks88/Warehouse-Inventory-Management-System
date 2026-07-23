<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::query()->create([
            'name' => 'Admin',
            'slug' => 'admin',
            'permissions' => [
                'manage_users',
                'manage_products',
                'manage_categories',
                'manage_suppliers',
                'manage_inventory',
                'manage_stock_movement',
                'view_dashboard',
                'view_reports',
                'view_products',
                'view_inventory',
                'update_stock',
            ],
        ]);

        $managerRole = Role::query()->create([
            'name' => 'Warehouse Manager',
            'slug' => 'warehouse_manager',
            'permissions' => [
                'manage_products',
                'manage_inventory',
                'manage_stock_movement',
                'view_dashboard',
                'view_products',
                'view_inventory',
                'update_stock',
            ],
        ]);

        $staffRole = Role::query()->create([
            'name' => 'Staff',
            'slug' => 'staff',
            'permissions' => [
                'view_products',
                'update_stock',
                'view_inventory',
            ],
        ]);

        User::query()->create([
            'name' => 'Admin User',
            'email' => 'admin@warehouse.test',
            'password' => Hash::make('password'),
            'role_id' => $adminRole->id,
        ]);

        User::query()->create([
            'name' => 'Warehouse Manager',
            'email' => 'manager@warehouse.test',
            'password' => Hash::make('password'),
            'role_id' => $managerRole->id,
        ]);

        User::query()->create([
            'name' => 'Staff User',
            'email' => 'staff@warehouse.test',
            'password' => Hash::make('password'),
            'role_id' => $staffRole->id,
        ]);

        $electronics = Category::query()->create([
            'name' => 'Electronics',
            'description' => 'Electronic devices and accessories',
        ]);

        $furniture = Category::query()->create([
            'name' => 'Furniture',
            'description' => 'Office and warehouse furniture',
        ]);

        $supplies = Category::query()->create([
            'name' => 'Office Supplies',
            'description' => 'Stationery and office consumables',
        ]);

        $supplierA = Supplier::query()->create([
            'name' => 'TechSource Ltd',
            'contact_number' => '+1-555-0101',
            'email' => 'sales@techsource.test',
            'address' => '100 Industrial Ave, Suite 4',
        ]);

        $supplierB = Supplier::query()->create([
            'name' => 'Office Pro Supplies',
            'contact_number' => '+1-555-0202',
            'email' => 'orders@officepro.test',
            'address' => '55 Commerce Blvd',
        ]);

        $products = [
            [
                'name' => 'Wireless Mouse',
                'sku' => 'ELE-MOUSE-001',
                'category_id' => $electronics->id,
                'supplier_id' => $supplierA->id,
                'quantity' => 120,
                'price' => 24.99,
                'minimum_stock_level' => 20,
            ],
            [
                'name' => 'USB-C Hub',
                'sku' => 'ELE-HUB-002',
                'category_id' => $electronics->id,
                'supplier_id' => $supplierA->id,
                'quantity' => 8,
                'price' => 49.50,
                'minimum_stock_level' => 15,
            ],
            [
                'name' => 'Ergonomic Chair',
                'sku' => 'FUR-CHAIR-001',
                'category_id' => $furniture->id,
                'supplier_id' => $supplierB->id,
                'quantity' => 35,
                'price' => 189.00,
                'minimum_stock_level' => 10,
            ],
            [
                'name' => 'Standing Desk',
                'sku' => 'FUR-DESK-002',
                'category_id' => $furniture->id,
                'supplier_id' => $supplierB->id,
                'quantity' => 5,
                'price' => 349.00,
                'minimum_stock_level' => 8,
            ],
            [
                'name' => 'A4 Copy Paper (Ream)',
                'sku' => 'SUP-PAPER-001',
                'category_id' => $supplies->id,
                'supplier_id' => $supplierB->id,
                'quantity' => 250,
                'price' => 6.50,
                'minimum_stock_level' => 50,
            ],
            [
                'name' => 'Ballpoint Pens (Box)',
                'sku' => 'SUP-PEN-002',
                'category_id' => $supplies->id,
                'supplier_id' => $supplierB->id,
                'quantity' => 12,
                'price' => 9.99,
                'minimum_stock_level' => 25,
            ],
        ];

        foreach ($products as $data) {
            $product = Product::query()->create($data);
            Inventory::query()->create([
                'product_id' => $product->id,
                'quantity' => $product->quantity,
                'location' => 'A-'.str_pad((string) $product->id, 2, '0', STR_PAD_LEFT),
            ]);
        }
    }
}
