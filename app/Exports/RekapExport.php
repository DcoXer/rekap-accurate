<?php

namespace App\Exports;

use App\Models\Upload;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class RekapExport implements WithMultipleSheets
{
    public function __construct(
        private int $year,
        private int $month,
    ) {}

    public function sheets(): array
    {
        $uploads = Upload::with('category')
            ->whereYear('period_date', $this->year)
            ->whereMonth('period_date', $this->month)
            ->where('status', 'done')
            ->orderBy('id', 'desc')
            ->get()
            ->unique('category_id'); // latest per category

        return $uploads->map(fn (Upload $upload) => new SummaryExport($upload))->values()->all();
    }
}
