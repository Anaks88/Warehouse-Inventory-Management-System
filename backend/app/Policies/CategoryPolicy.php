<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

class CategoryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission('manage_categories')
            || $user->hasPermission('view_products')
            || $user->hasPermission('manage_products');
    }

    public function view(User $user, Category $category): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission('manage_categories');
    }

    public function update(User $user, Category $category): bool
    {
        return $user->hasPermission('manage_categories');
    }

    public function delete(User $user, Category $category): bool
    {
        return $user->hasPermission('manage_categories');
    }
}
