<?php
namespace App\Services;

use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\IOFactory;

class AccurateExcelParser
{
    /**
     * Parse XLS file and return array of items.
     * Raw XLS structure (0-indexed columns):
     * col[0] = company/page/footer info
     * col[1] = "Item No." header OR category header e.g. "1- ABB"
     * col[2] = Item code (penanda data row)
     * col[7] = Item description / nama barang
     * col[11] = Quantity
     * col[15] = Total Cost Value
     */
    public function parse(string $filePath): array
    {
        $spreadsheet = IOFactory::load($filePath);
        $items = [];
        $no = 1;

        foreach ($spreadsheet->getAllSheets() as $sheet) {
            $rows = $sheet->toArray(null, true, true, false);

            foreach ($rows as $row) {
                // Ensure row has enough columns
                while (count($row) < 16) {
                    $row[] = null;
                }

                $col0 = trim((string) ($row[0] ?? ''));
                $col1 = trim((string) ($row[1] ?? ''));
                $col2 = trim(str_replace(',', '', (string) ($row[2] ?? '')));
                $col7 = trim((string) ($row[7] ?? ''));
                $col11 = $row[11] ?? null;
                $col15 = $row[15] ?? null;

                // Skip header/footer rows
                if ($col1 === 'Item No.') continue;
                if (str_starts_with($col0, 'As of ')) continue;
                if (str_contains($col0, 'ACCURATE Accounting System Report')) continue;
                if (str_contains($col0, 'Printed on')) continue;
                if (str_contains($col0, 'Page ')) continue;
                if (str_contains($col0, 'Filtered By')) continue;
                // Category header row (e.g. "1- ABB")
                if (preg_match('/^\d+[-–]\s*.+/', $col1) && empty($col2)) continue;
                // Subtotal row: col2 null but col11 has value
                if (empty($col2) && $col11 !== null && $col11 !== '') continue;
                // Skip if no item code
                if (empty($col2)) continue;

                $qty = (int) $this->parseNumber($col11);
                $totalNilai = $this->parseNumber($col15);
                $nilaiSatuan = ($qty > 0 && $totalNilai > 0)
                    ? round($totalNilai / $qty, 2)
                    : null;

                $items[] = [
                    'no'           => $no++,
                    'kode_ref'     => $col2 ?: null,
                    'nama_barang'  => $col7,
                    'qty'          => $qty,
                    'nilai_satuan' => $nilaiSatuan,
                    'total_nilai'  => $totalNilai,
                ];
            }
        }

        return $items;
    }

    /**
     * Parse number string dari Accurate Desktop export (English format).
     * comma = thousands separator, dot = decimal separator.
     * e.g. "4,856,876.64" → 4856876.64
     * e.g. "4.00"         → 4.0
     * e.g. "169,002.00"   → 169002.0
     */
    private function parseNumber(mixed $val): float
    {
        if ($val === null || $val === '') return 0.0;
        if (is_int($val) || is_float($val)) return (float) $val;

        $str = trim((string) $val);
        if ($str === '') return 0.0;

        // Remove commas (thousands separator), keep dot (decimal separator)
        $str = str_replace(',', '', $str);

        return (float) $str;
    }

    /**
     * Extract period date from XLS header.
     * Looks for row where col[0] starts with "As of ".
     * Format: "As of 30 Apr 2026"
     */
    public function extractPeriodDate(string $filePath): Carbon
    {
        $spreadsheet = IOFactory::load($filePath);

        foreach ($spreadsheet->getAllSheets() as $sheet) {
            $rows = $sheet->toArray(null, true, true, false);

            foreach ($rows as $row) {
                $col0 = trim((string) ($row[0] ?? ''));
                if (str_starts_with($col0, 'As of ')) {
                    $dateStr = substr($col0, 6);
                    try {
                        return Carbon::createFromFormat('d M Y', trim($dateStr));
                    } catch (\Exception $e) {
                        // continue searching
                    }
                }
            }
        }

        return Carbon::now();
    }
}
