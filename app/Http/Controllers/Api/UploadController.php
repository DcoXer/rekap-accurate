<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SummaryItem;
use App\Models\Upload;
use App\Services\AccurateExcelParser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    public function __construct(private AccurateExcelParser $parser) {}

    public function index(Request $request): JsonResponse
    {
        $query = Upload::with('category')->latest();

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        return response()->json($query->get()->map(fn ($upload) => [
            'id'                => $upload->id,
            'category'          => $upload->category,
            'original_filename' => $upload->original_filename,
            'period_date'       => $upload->period_date?->format('Y-m-d'),
            'status'            => $upload->status,
            'created_at'        => $upload->created_at,
        ]));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file'        => 'required|file|mimes:xls,xlsx|max:5120',
            'category_id' => 'required|exists:categories,id',
        ]);

        $file = $request->file('file');
        $storedPath = $file->storeAs('accurate-uploads', $file->getClientOriginalName());

        $upload = Upload::create([
            'category_id'       => $request->integer('category_id'),
            'original_filename' => $file->getClientOriginalName(),
            'stored_path'       => $storedPath,
            'period_date'       => null,
            'status'            => 'processing',
        ]);

        try {
            $filePath = Storage::path($storedPath);

            $periodDate = $this->parser->extractPeriodDate($filePath);
            $upload->update(['period_date' => $periodDate]);

            $items = $this->parser->parse($filePath);

            SummaryItem::insert(array_map(fn ($item) => array_merge($item, [
                'upload_id'  => $upload->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]), $items));

            $upload->update(['status' => 'done']);

            return response()->json([
                'upload_id'   => $upload->id,
                'period_date' => $upload->fresh()->period_date?->format('Y-m-d'),
                'status'      => 'done',
                'item_count'  => count($items),
            ], 201);
        } catch (\Throwable $e) {
            $upload->update(['status' => 'failed']);

            return response()->json([
                'message' => 'Gagal memproses file: '.$e->getMessage(),
            ], 422);
        }
    }

    public function destroy(Upload $upload): JsonResponse
    {
        Storage::delete($upload->stored_path);
        $upload->delete();

        return response()->json(null, 204);
    }
}
