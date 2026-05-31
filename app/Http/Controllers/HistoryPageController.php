<?php
namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Upload;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HistoryPageController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Upload::with('category')->latest();

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        $uploads = $query->get()->map(fn ($u) => [
            'id'                => $u->id,
            'category'          => $u->category,
            'original_filename' => $u->original_filename,
            'period_date'       => $u->period_date?->format('Y-m-d'),
            'period_label'      => $u->period_date?->isoFormat('MMMM YYYY'),
            'status'            => $u->status,
            'created_at'        => $u->created_at->format('d/m/Y H:i'),
        ]);

        return Inertia::render('history', [
            'uploads'            => $uploads,
            'categories'         => Category::orderBy('name')->get(),
            'filter_category_id' => $request->integer('category_id') ?: null,
        ]);
    }

    public function destroy(Upload $upload): RedirectResponse
    {
        $filename = $upload->original_filename;
        Storage::delete($upload->stored_path);
        $upload->delete();

        return redirect()->route('history')
            ->with('toast', ['type' => 'success', 'message' => "Upload \"{$filename}\" berhasil dihapus."]);
    }
}
