<?php

namespace App\Policies;

use App\Models\Supplier;
use App\Models\User;

class SupplierPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission('manage_suppliers')
            || $user->hasPermission('manage_products')
            || $user->hasPermission('view_products');
    }

    public function view(User $user, Supplier $supplier): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission('manage_suppliers');
    }

    public function update(User $user, Supplier $supplier): bool
    {
        return $user->hasPermission('manage_suppliers');
    }

    public function delete(User $user, Supplier $supplier): bool
    {
        return $user->hasPermission('manage_suppliers');
    }
}
