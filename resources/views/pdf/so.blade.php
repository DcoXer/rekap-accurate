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
    .col-no    { width: 5%; }
    .col-nama  { width: 45%; }
    .col-type  { width: 20%; }
    .col-qty   { width: 10%; }
    .col-fisik { width: 20%; }
    td.col-fisik { background-color: #fffde7; }
</style>
</head>
<body>
<div class="header">
    <h2>PT. CAKRA RAYA TEKNOLOGI</h2>
    <h3>STOCK OPNAME - {{ strtoupper($category) }}</h3>
    <p>Per {{ $period_label }}</p>
</div>

<table>
    <thead>
        <tr>
            <th class="col-no">NO</th>
            <th class="col-nama">NAMA BARANG</th>
            <th class="col-type">TYPE</th>
            <th class="col-qty">QTY</th>
            <th class="col-fisik">FISIK</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($items as $item)
        <tr>
            <td class="text-center">{{ $item->no }}</td>
            <td>{{ $item->nama_barang }}</td>
            <td>{{ $item->type ?? '-' }}</td>
            <td class="text-right">{{ number_format($item->qty, 0, ',', '.') }}</td>
            <td class="col-fisik"></td>
        </tr>
        @endforeach
    </tbody>
</table>
</body>
</html>
