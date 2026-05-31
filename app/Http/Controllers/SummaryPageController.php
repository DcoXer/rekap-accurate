<?php
namespace App\Http\Controllers;

use App\Exports\SummaryExport;
use App\Models\Upload;
use Barryvdh\DomPDF\Facade\Pdf;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SummaryPageController extends Controller
{
    public function show(Upload $upload): Response
    {
        $upload->load('category');
        $items = $upload->summaryItems()->orderBy('no')->get();

        return Inertia::render('summary', [
            'upload' => [
                'id'                => $upload->id,
                'category'          => $upload->category,
                'original_filename' => $upload->original_filename,
                'period_date'       => $upload->period_date?->format('Y-m-d'),
                'period_label'      => $upload->period_date?->isoFormat('D MMMM YYYY'),
                'status'            => $upload->status,
            ],
            'items'       => $items,
            'total_qty'   => $items->sum('qty'),
            'total_nilai' => $items->sum('total_nilai'),
        ]);
    }

    public function exportExcel(Upload $upload): BinaryFileResponse
    {
        $upload->load('category');
        $filename = 'stock-' . $upload->category->slug . '-' . $upload->period_date?->format('Y-m') . '.xlsx';

        return Excel::download(new SummaryExport($upload), $filename);
    }

    public function exportPdf(Upload $upload): \Symfony\Component\HttpFoundation\Response
    {
        $upload->load('category');
        $items = $upload->summaryItems()->orderBy('no')->get();

        $pdf = Pdf::loadView('pdf.summary', [
            'upload'      => $upload,
            'items'       => $items,
            'total_qty'   => $items->sum('qty'),
            'total_nilai' => $items->sum('total_nilai'),
        ])->setPaper('a4', 'landscape');

        $filename = 'stock-' . $upload->category->slug . '-' . $upload->period_date?->format('Y-m') . '.pdf';

        return $pdf->download($filename);
    }
}
