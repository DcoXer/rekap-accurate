<?php
namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\SummaryItem;
use App\Models\Upload;
use App\Services\AccurateExcelParser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class UploadPageController extends Controller
{
    public function __construct(private AccurateExcelParser $parser) {}

    public function create(): Response
    {
        return Inertia::render('upload', [
            'categories' => Category::orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'file'        => 'required|file|mimes:xls,xlsx|max:5120',
            'category_id' => 'required|exists:categories,id',
            'period_date' => 'required|date_format:Y-m-d',
        ]);

        $file = $request->file('file');
        $storedPath = $file->storeAs('accurate-uploads', $file->getClientOriginalName());

        $upload = Upload::create([
            'category_id'       => $request->integer('category_id'),
            'original_filename' => $file->getClientOriginalName(),
            'stored_path'       => $storedPath,
            'period_date'       => $request->input('period_date'),
            'status'            => 'processing',
        ]);

        try {
            $filePath = Storage::path($storedPath);

            $items = $this->parser->parse($filePath);

            SummaryItem::insert(array_map(fn ($item) => array_merge($item, [
                'upload_id'  => $upload->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]), $items));

            $upload->update(['status' => 'done']);

            return redirect()->route('summary.show', $upload->id);
        } catch (\Throwable $e) {
            $upload->update(['status' => 'failed']);

            return back()->withErrors(['file' => 'Gagal memproses file: '.$e->getMessage()]);
        }
    }
}
