<?php
namespace App\Http\Controllers;

use App\Exports\RekapExport;
use App\Models\Category;
use App\Models\Upload;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class RekapController extends Controller
{
    public function index(Request $request): Response
    {
        $period = $request->get('period', now()->format('Y-m'));
        [$year, $month] = explode('-', $period);

        $categories = Category::orderBy('name')->get();

        $rekap = $categories->map(function (Category $category) use ($year, $month) {
            $uploads = Upload::where('category_id', $category->id)
                ->whereYear('period_date', $year)
                ->whereMonth('period_date', $month)
                ->where('status', 'done')
                ->with('summaryItems')
                ->get();

            return [
                'category_id'      => $category->id,
                'category_name'    => $category->name,
                'category_slug'    => $category->slug,
                'total_nilai'      => $uploads->flatMap->summaryItems->sum('total_nilai'),
                'total_qty'        => $uploads->flatMap->summaryItems->sum('qty'),
                'latest_upload_id' => $uploads->first()?->id,
            ];
        });

        return Inertia::render('rekap', [
            'period'      => $period,
            'rekap'       => $rekap,
            'grand_total' => $rekap->sum('total_nilai'),
        ]);
    }

    public function exportExcel(Request $request): BinaryFileResponse
    {
        $period = $request->get('period', now()->format('Y-m'));
        [$year, $month] = explode('-', $period);

        $filename = 'rekap-stok-' . $period . '.xlsx';

        return Excel::download(new RekapExport((int) $year, (int) $month), $filename);
    }
}
