<?php

namespace App\Http\Controllers;

use App\Exports\SoExport;
use App\Models\Category;
use App\Models\SoItem;
use App\Models\SoUpload;
use App\Services\AccurateExcelParser;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SoController extends Controller
{
    public function __construct(private AccurateExcelParser $parser) {}

    public function create(): Response
    {
        return Inertia::render('so-upload', [
            'categories' => Category::orderBy('name')->get(['id', 'name', 'slug']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'file'        => 'required|file|mimes:xls,xlsx|max:5120',
            'category_id' => 'required|exists:categories,id',
            'period_date' => 'required|date_format:Y-m-d',
        ]);

        $file       = $request->file('file');
        $storedPath = $file->storeAs('so-uploads', $file->getClientOriginalName());

        $soUpload = SoUpload::create([
            'category_id'       => $request->integer('category_id'),
            'original_filename' => $file->getClientOriginalName(),
            'stored_path'       => $storedPath,
            'period_date'       => $request->input('period_date'),
        ]);

        $raw = $this->parser->parse(Storage::path($storedPath));

        SoItem::insert(array_map(fn ($item) => [
            'so_upload_id' => $soUpload->id,
            'no'           => $item['no'],
            'nama_barang'  => $item['nama_barang'],
            'type'         => $item['kode_ref'],
            'qty'          => $item['qty'],
            'created_at'   => now(),
            'updated_at'   => now(),
        ], $raw));

        return redirect()->route('so.result', $soUpload->id);
    }

    public function result(SoUpload $soUpload): Response
    {
        $soUpload->load('category');
        $items = $soUpload->soItems()->orderBy('no')->get();

        return Inertia::render('so-result', [
            'soUpload'     => [
                'id'                => $soUpload->id,
                'category_name'     => $soUpload->category->name,
                'original_filename' => $soUpload->original_filename,
                'period_label'      => $soUpload->period_date->isoFormat('D MMMM YYYY'),
            ],
            'items' => $items,
        ]);
    }

    public function exportPdf(SoUpload $soUpload): \Symfony\Component\HttpFoundation\Response
    {
        $soUpload->load('category');
        $items = $soUpload->soItems()->orderBy('no')->get();

        $pdf = Pdf::loadView('pdf.so', [
            'items'        => $items,
            'category'     => $soUpload->category->name,
            'period_label' => $soUpload->period_date->isoFormat('D MMMM YYYY'),
        ])->setPaper('a4', 'portrait');

        $filename = 'so-' . $soUpload->category->slug . '-' . $soUpload->period_date->format('Y-m') . '.pdf';

        return $pdf->download($filename);
    }

    public function exportExcel(SoUpload $soUpload): BinaryFileResponse
    {
        $soUpload->load('category');
        $items       = $soUpload->soItems()->orderBy('no')->get()->toArray();
        $periodLabel = $soUpload->period_date->isoFormat('D MMMM YYYY');
        $filename    = 'so-' . $soUpload->category->slug . '-' . $soUpload->period_date->format('Y-m') . '.xlsx';

        return Excel::download(new SoExport($items, $soUpload->category->name, $periodLabel), $filename);
    }

    public function history(Request $request): Response
    {
        $query = SoUpload::with('category')->latest();

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        $soUploads = $query->get()->map(fn ($u) => [
            'id'                => $u->id,
            'category'          => ['id' => $u->category->id, 'name' => $u->category->name],
            'original_filename' => $u->original_filename,
            'period_label'      => $u->period_date->isoFormat('D MMMM YYYY'),
            'created_at'        => $u->created_at->format('d/m/Y H:i'),
        ]);

        return Inertia::render('so-history', [
            'soUploads'          => $soUploads,
            'categories'         => \App\Models\Category::orderBy('name')->get(['id', 'name']),
            'filter_category_id' => $request->integer('category_id') ?: null,
        ]);
    }

    public function destroy(SoUpload $soUpload): RedirectResponse
    {
        $filename = $soUpload->original_filename;
        Storage::delete($soUpload->stored_path);
        $soUpload->delete();

        return redirect()->route('so.history')
            ->with('toast', ['type' => 'success', 'message' => "SO \"{$filename}\" berhasil dihapus."]);
    }
}
