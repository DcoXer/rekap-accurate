<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryPageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('categories', [
            'categories' => Category::orderBy('name')
                ->withCount('uploads')
                ->get()
                ->map(fn ($c) => [
                    'id'           => $c->id,
                    'name'         => $c->name,
                    'slug'         => $c->slug,
                    'uploads_count' => $c->uploads_count,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
        ]);

        Category::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
        ]);

        return redirect()->route('categories')
            ->with('toast', ['type' => 'success', 'message' => "Kategori \"{$validated['name']}\" berhasil ditambahkan."]);
    }

    public function destroy(Category $category): RedirectResponse
    {
        $name = $category->name;
        $category->delete();

        return redirect()->route('categories')
            ->with('toast', ['type' => 'success', 'message' => "Kategori \"{$name}\" berhasil dihapus."]);
    }
}
