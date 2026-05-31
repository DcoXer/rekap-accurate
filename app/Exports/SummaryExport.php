<?php

namespace App\Exports;

use App\Models\Upload;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithCustomStartCell;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;

class SummaryExport implements
    FromCollection,
    WithHeadings,
    WithMapping,
    WithCustomStartCell,
    WithEvents,
    WithTitle,
    ShouldAutoSize
{
    private int $headerRows = 4; // rows before the table header
    private int $itemCount;

    public function __construct(private Upload $upload)
    {
        $this->itemCount = $upload->summaryItems()->count();
    }

    public function collection()
    {
        return $this->upload->summaryItems()->orderBy('no')->get();
    }

    public function headings(): array
    {
        return ['NO', 'NAMA BARANG', 'KODE / REF', 'QTY', 'NILAI SATUAN (IDR)', 'TOTAL NILAI (IDR)'];
    }

    public function map($item): array
    {
        return [
            $item->no,
            $item->nama_barang,
            $item->kode_ref ?? '-',
            (int) $item->qty,
            (float) ($item->nilai_satuan ?? 0),
            (float) $item->total_nilai,
        ];
    }

    // Data table starts at row 5 (rows 1-3 = info header, row 4 = empty)
    public function startCell(): string
    {
        return 'A' . ($this->headerRows + 1);
    }

    public function title(): string
    {
        return $this->upload->category->name;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $category   = $this->upload->category->name;
                $periodLabel = $this->upload->period_date?->translatedFormat('d F Y') ?? '-';

                // ── Info header rows ──────────────────────────────────────
                $sheet->mergeCells('A1:F1');
                $sheet->setCellValue('A1', 'PT. CAKRA RAYA TEKNOLOGI');
                $sheet->getStyle('A1')->applyFromArray([
                    'font'      => ['bold' => true, 'size' => 14],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
                ]);

                $sheet->mergeCells('A2:F2');
                $sheet->setCellValue('A2', 'STOCK KOMPONEN - ' . strtoupper($category));
                $sheet->getStyle('A2')->applyFromArray([
                    'font'      => ['bold' => true, 'size' => 12],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
                ]);

                $sheet->mergeCells('A3:F3');
                $sheet->setCellValue('A3', 'Per ' . $periodLabel);
                $sheet->getStyle('A3')->applyFromArray([
                    'font'      => ['size' => 10],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
                ]);

                // ── Table header (row 5) ──────────────────────────────────
                $headerRow = $this->headerRows + 1;
                $sheet->getStyle("A{$headerRow}:F{$headerRow}")->applyFromArray([
                    'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                    'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '2d6a4f']],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                    'borders'   => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'FFFFFF']]],
                ]);

                // ── Data rows ─────────────────────────────────────────────
                $dataStart = $headerRow + 1;
                $dataEnd   = $dataStart + $this->itemCount - 1;

                // Accounting format for nilai columns
                $accountingFmt = '#,##0.00';
                $sheet->getStyle("E{$dataStart}:F{$dataEnd}")->getNumberFormat()->setFormatCode($accountingFmt);
                $sheet->getStyle("D{$dataStart}:D{$dataEnd}")->getNumberFormat()->setFormatCode('#,##0');

                // Force kode/ref column as text so numeric-looking codes stay as-is
                $sheet->getStyle("C{$dataStart}:C{$dataEnd}")->getNumberFormat()->setFormatCode(NumberFormat::FORMAT_TEXT);

                // Center align NO column
                $sheet->getStyle("A{$dataStart}:A{$dataEnd}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);

                // Right align numeric columns
                $sheet->getStyle("D{$dataStart}:F{$dataEnd}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);

                // Alternating row color + ensure 0 is written for empty nilai_satuan cells
                for ($r = $dataStart; $r <= $dataEnd; $r++) {
                    if ($r % 2 === 0) {
                        $sheet->getStyle("A{$r}:F{$r}")->getFill()
                            ->setFillType(Fill::FILL_SOLID)
                            ->getStartColor()->setRGB('F2FAF5');
                    }
                    // Re-write kode/ref as explicit string to prevent numeric conversion
                    $sheet->getCell("C{$r}")->setValueExplicit(
                        (string) ($sheet->getCell("C{$r}")->getValue() ?? '-'),
                        \PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING
                    );

                    // nilai 0/null → cell may be empty → force write 0
                    foreach (['E', 'F'] as $col) {
                        $cell = $sheet->getCell("{$col}{$r}");
                        if ($cell->getValue() === null || $cell->getValue() === '') {
                            $cell->setValue(0);
                        }
                    }
                }

                // Borders on data + header
                $sheet->getStyle("A{$headerRow}:F{$dataEnd}")->applyFromArray([
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'CCCCCC']]],
                ]);

                // ── Footer total row ──────────────────────────────────────
                $footerRow  = $dataEnd + 1;
                $totalQty   = $this->upload->summaryItems()->sum('qty');
                $totalNilai = (float) $this->upload->summaryItems()->sum('total_nilai');

                $sheet->mergeCells("A{$footerRow}:C{$footerRow}");
                $sheet->setCellValue("A{$footerRow}", 'TOTAL ' . strtoupper($category));
                $sheet->setCellValue("D{$footerRow}", $totalQty);
                $sheet->setCellValue("F{$footerRow}", $totalNilai);

                $sheet->getStyle("D{$footerRow}")->getNumberFormat()->setFormatCode('#,##0');
                $sheet->getStyle("F{$footerRow}")->getNumberFormat()->setFormatCode($accountingFmt);
                $sheet->getStyle("A{$footerRow}:F{$footerRow}")->applyFromArray([
                    'font'    => ['bold' => true],
                    'fill'    => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'd8f3dc']],
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'AAAAAA']]],
                ]);
                $sheet->getStyle("A{$footerRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle("D{$footerRow}:F{$footerRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
            },
        ];
    }
}
