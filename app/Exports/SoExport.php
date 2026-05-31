<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithCustomStartCell;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class SoExport implements FromArray, WithHeadings, WithCustomStartCell, WithEvents, WithTitle, ShouldAutoSize
{
    private int $headerRows = 4;

    public function __construct(
        private array  $items,
        private string $category,
        private string $periodLabel,
    ) {}

    public function array(): array
    {
        return array_map(fn ($item) => [
            $item['no'],
            $item['nama_barang'],
            $item['type'] ?? '-',
            $item['qty'],
            '', // Fisik — diisi manual
        ], $this->items);
    }

    public function headings(): array
    {
        return ['NO', 'NAMA BARANG', 'TYPE', 'QTY', 'FISIK'];
    }

    public function startCell(): string
    {
        return 'A' . ($this->headerRows + 1);
    }

    public function title(): string
    {
        return $this->category;
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet     = $event->sheet->getDelegate();
                $itemCount = count($this->items);

                // ── Info header ───────────────────────────────────────────
                foreach ([
                    'A1' => ['text' => 'PT. CAKRA RAYA TEKNOLOGI', 'size' => 14, 'bold' => true],
                    'A2' => ['text' => 'STOCK OPNAME - ' . strtoupper($this->category), 'size' => 12, 'bold' => true],
                    'A3' => ['text' => 'Per ' . $this->periodLabel, 'size' => 10, 'bold' => false],
                ] as $cell => $style) {
                    $sheet->mergeCells("{$cell}:E" . substr($cell, 1));
                    $sheet->setCellValue($cell, $style['text']);
                    $sheet->getStyle($cell)->applyFromArray([
                        'font'      => ['bold' => $style['bold'], 'size' => $style['size']],
                        'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
                    ]);
                }

                // ── Table header row ──────────────────────────────────────
                $headerRow = $this->headerRows + 1;
                $sheet->getStyle("A{$headerRow}:E{$headerRow}")->applyFromArray([
                    'font'      => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                    'fill'      => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '2d6a4f']],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                    'borders'   => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'FFFFFF']]],
                ]);

                // ── Data rows ─────────────────────────────────────────────
                $dataStart = $headerRow + 1;
                $dataEnd   = $dataStart + $itemCount - 1;

                // QTY right align, center NO
                $sheet->getStyle("A{$dataStart}:A{$dataEnd}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle("D{$dataStart}:D{$dataEnd}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle("D{$dataStart}:D{$dataEnd}")->getNumberFormat()->setFormatCode('#,##0');

                // Alternating rows
                for ($r = $dataStart; $r <= $dataEnd; $r++) {
                    if ($r % 2 === 0) {
                        $sheet->getStyle("A{$r}:E{$r}")->getFill()
                            ->setFillType(Fill::FILL_SOLID)
                            ->getStartColor()->setRGB('F2FAF5');
                    }
                    // Fisik column: light yellow bg to indicate fill-in area
                    $sheet->getStyle("E{$r}")->getFill()
                        ->setFillType(Fill::FILL_SOLID)
                        ->getStartColor()->setRGB('FFFDE7');
                }

                // Borders
                $sheet->getStyle("A{$headerRow}:E{$dataEnd}")->applyFromArray([
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'CCCCCC']]],
                ]);

                // Fisik column wider for writing space
                $sheet->getColumnDimension('E')->setWidth(20);
            },
        ];
    }
}
