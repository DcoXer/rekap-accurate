<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
    body { font-family: DejaVu Sans, sans-serif; font-size: 9px; margin: 0; padding: 10px; }
    h2, h3 { margin: 0; padding: 0; }
    .header { text-align: center; margin-bottom: 15px; }
    .header h2 { font-size: 13px; text-transform: uppercase; }
    .header h3 { font-size: 11px; }
    .header p { font-size: 10px; margin: 2px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { background-color: #2d6a4f; color: white; padding: 5px 4px; text-align: center; font-size: 9px; }
    td { padding: 4px; border: 1px solid #ccc; font-size: 8.5px; }
    tr:nth-child(even) { background-color: #f9f9f9; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .footer-row td { font-weight: bold; background-color: #d8f3dc; }
    .col-no { width: 4%; }
    .col-nama { width: 35%; }
    .col-kode { width: 15%; }
    .col-qty { width: 8%; }
    .col-satuan { width: 18%; }
    .col-total { width: 20%; }
</style>
</head>
<body>
<div class="header">
    <h2>PT. CAKRA RAYA TEKNOLOGI</h2>
    <h3>STOCK KOMPONEN - {{ strtoupper($upload->category->name) }}</h3>
    <p>Per {{ $upload->period_date?->translatedFormat('d F Y') }}</p>
</div>

<table>
    <thead>
        <tr>
            <th class="col-no">NO</th>
            <th class="col-nama">NAMA BARANG</th>
            <th class="col-kode">KODE / REF</th>
            <th class="col-qty">QTY</th>
            <th class="col-satuan">NILAI SATUAN (IDR)</th>
            <th class="col-total">TOTAL NILAI (IDR)</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($items as $item)
        <tr>
            <td class="text-center">{{ $item->no }}</td>
            <td>{{ $item->nama_barang }}</td>
            <td>{{ $item->kode_ref ?? '-' }}</td>
            <td class="text-right">{{ number_format($item->qty, 0, ',', '.') }}</td>
            <td class="text-right">
                @if ($item->nilai_satuan !== null)
                    {{ number_format($item->nilai_satuan, 2, ',', '.') }}
                @else
                    -
                @endif
            </td>
            <td class="text-right">{{ number_format($item->total_nilai, 2, ',', '.') }}</td>
        </tr>
        @endforeach
        <tr class="footer-row">
            <td colspan="3" class="text-right">TOTAL {{ strtoupper($upload->category->name) }}</td>
            <td class="text-right">{{ number_format($total_qty, 0, ',', '.') }}</td>
            <td></td>
            <td class="text-right">{{ number_format($total_nilai, 2, ',', '.') }}</td>
        </tr>
    </tbody>
</table>
</body>
</html>
