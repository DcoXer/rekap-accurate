<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Upload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RekapController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'period' => 'required|date_format:Y-m',
        ]);

        $period = $request->input('period');
        [$year, $month] = explode('-', $period);

        $categories = Category::orderBy('name')->get();

        $rekap = $categories->map(function (Category $category) use ($year, $month) {
            $uploads = Upload::where('category_id', $category->id)
                ->whereYear('period_date', $year)
                ->whereMonth('period_date', $month)
                ->where('status', 'done')
                ->with('summaryItems')
                ->get();

            $totalNilai = $uploads->flatMap->summaryItems->sum('total_nilai');
            $totalQty   = $uploads->flatMap->summaryItems->sum('qty');
            $uploadIds  = $uploads->pluck('id');

            return [
                'category_id'   => $category->id,
                'category_name' => $category->name,
                'category_slug' => $category->slug,
                'total_nilai'   => $totalNilai,
                'total_qty'     => $totalQty,
                'upload_ids'    => $uploadIds,
            ];
        });

        $grandTotal = $rekap->sum('total_nilai');

        return response()->json([
            'period'      => $period,
            'rekap'       => $rekap,
            'grand_total' => $grandTotal,
        ]);
    }
}
