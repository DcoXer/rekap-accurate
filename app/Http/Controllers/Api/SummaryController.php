<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Upload;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class SummaryController extends Controller
{
    public function index(Upload $upload): JsonResponse
    {
        $upload->load('category');

        return response()->json([
            'upload' => [
                'id'                => $upload->id,
                'category'          => $upload->category,
                'original_filename' => $upload->original_filename,
                'period_date'       => $upload->period_date?->format('Y-m-d'),
                'status'            => $upload->status,
            ],
            'items' => $upload->summaryItems()->orderBy('no')->get(),
        ]);
    }

    public function exportPdf(Upload $upload): Response
    {
        $upload->load('category');
        $items = $upload->summaryItems()->orderBy('no')->get();

        $totalQty   = $items->sum('qty');
        $totalNilai = $items->sum('total_nilai');

        $pdf = Pdf::loadView('pdf.summary', [
            'upload'      => $upload,
            'items'       => $items,
            'total_qty'   => $totalQty,
            'total_nilai' => $totalNilai,
        ])->setPaper('a4', 'landscape');

        $filename = 'stock-'.$upload->category->slug.'-'.$upload->period_date?->format('Y-m').'.pdf';

        return $pdf->download($filename);
    }
}
