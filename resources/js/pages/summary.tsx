import { Head, Link } from '@inertiajs/react';
import { createColumnHelper, flexRender, getCoreRowModel, getPaginationRowModel, useReactTable } from '@tanstack/react-table';
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileDown, FileSpreadsheet, Hash, Package, Layers } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { formatRupiah, formatQty } from '@/lib/format';
import type { BreadcrumbItem } from '@/types';

type SummaryItem = {
    id: number;
    no: number;
    nama_barang: string;
    kode_ref: string | null;
    qty: number;
    nilai_satuan: number | null;
    total_nilai: number;
};

type Upload = {
    id: number;
    category: { id: number; name: string; slug: string };
    original_filename: string;
    period_date: string | null;
    period_label: string | null;
    status: string;
};

type Props = {
    upload: Upload;
    items: SummaryItem[];
    total_qty: number;
    total_nilai: number;
};

const columnHelper = createColumnHelper<SummaryItem>();

const columns = [
    columnHelper.accessor('no', {
        header: 'NO',
        cell: (info) => <span className="text-muted-foreground tabular-nums">{info.getValue()}</span>,
        size: 56,
    }),
    columnHelper.accessor('nama_barang', {
        header: 'NAMA BARANG',
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    columnHelper.accessor('kode_ref', {
        header: 'KODE / REF',
        cell: (info) => (
            <span className="text-muted-foreground font-mono text-xs">{info.getValue() ?? '-'}</span>
        ),
    }),
    columnHelper.accessor('qty', {
        header: 'QTY',
        cell: (info) => <span className="font-mono tabular-nums">{formatQty(info.getValue())}</span>,
    }),
    columnHelper.accessor('nilai_satuan', {
        header: 'NILAI SATUAN (IDR)',
        cell: (info) => <span className="font-mono tabular-nums">{formatRupiah(info.getValue())}</span>,
    }),
    columnHelper.accessor('total_nilai', {
        header: 'TOTAL NILAI (IDR)',
        cell: (info) => (
            <span className="font-mono font-semibold tabular-nums">{formatRupiah(info.getValue())}</span>
        ),
    }),
];

const PAGE_SIZE = 25;

export default function SummaryPage({ upload, items, total_qty, total_nilai }: Props) {
    const table = useReactTable({
        data: items,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: PAGE_SIZE, pageIndex: 0 } },
    });

    const { pageIndex, pageSize } = table.getState().pagination;
    const totalPages = table.getPageCount();
    const from = pageIndex * pageSize + 1;
    const to = Math.min((pageIndex + 1) * pageSize, items.length);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Rekap Stok', href: '/rekap' },
        { title: 'History', href: '/history' },
        { title: upload.category.name, href: `/summary/${upload.id}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Summary — ${upload.category.name}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Stock Komponen — {upload.category.name}
                        </h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">
                            Per {upload.period_label ?? upload.period_date ?? '-'}
                            <span className="mx-2 opacity-40">·</span>
                            <span className="font-mono text-xs">{upload.original_filename}</span>
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <Link href="/history">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-1.5 size-4" />
                                Kembali
                            </Button>
                        </Link>
                        <a href={`/summary/${upload.id}/export/excel`}>
                            <Button size="sm" variant="outline">
                                <FileSpreadsheet className="mr-1.5 size-4" />
                                Export Excel
                            </Button>
                        </a>
                        <a href={`/summary/${upload.id}/export/pdf`} target="_blank" rel="noreferrer">
                            <Button size="sm">
                                <FileDown className="mr-1.5 size-4" />
                                Export PDF
                            </Button>
                        </a>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-card">
                        <div className="flex items-center justify-between">
                            <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Total Item</p>
                            <Hash className="text-muted-foreground size-4" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{items.length}</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">baris data</p>
                    </div>
                    <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-card">
                        <div className="flex items-center justify-between">
                            <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Total QTY</p>
                            <Package className="text-muted-foreground size-4" />
                        </div>
                        <p className="mt-2 text-2xl font-bold font-mono">{formatQty(total_qty)}</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">unit</p>
                    </div>
                    <div className="rounded-xl border bg-white p-4 shadow-sm dark:bg-card">
                        <div className="flex items-center justify-between">
                            <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Total Nilai</p>
                            <Layers className="text-muted-foreground size-4" />
                        </div>
                        <p className="mt-2 text-2xl font-bold font-mono">{formatRupiah(total_nilai)}</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">IDR</p>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">Daftar Item Stok</h2>
                        <p className="text-muted-foreground mt-0.5 text-xs">{items.length} item ditemukan</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                    {table.getHeaderGroups().map((hg) =>
                                        hg.headers.map((header) => (
                                            <th key={header.id} className="px-4 py-3 text-left font-semibold">
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                            </th>
                                        )),
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {table.getRowModel().rows.map((row) => (
                                    <tr key={row.id} className="hover:bg-muted/20 transition-colors">
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-4 py-2.5">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                            Tidak ada data item
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot>
                                <tr className="border-t bg-muted/30">
                                    <td colSpan={3} className="px-4 py-3.5 text-right text-sm font-bold">
                                        TOTAL {upload.category.name.toUpperCase()}
                                    </td>
                                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums">
                                        {formatQty(total_qty)}
                                    </td>
                                    <td />
                                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums">
                                        {formatRupiah(total_nilai)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t px-5 py-3">
                        <p className="text-muted-foreground text-xs">
                            Menampilkan {items.length === 0 ? 0 : from}–{to} dari {items.length} item
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground text-xs">Baris per halaman</span>
                                <select
                                    value={pageSize}
                                    onChange={(e) => {
                                        table.setPageSize(Number(e.target.value));
                                        table.setPageIndex(0);
                                    }}
                                    className="border-input bg-background h-7 rounded-md border px-2 text-xs focus:outline-none"
                                >
                                    {[10, 25, 50, 100].map((size) => (
                                        <option key={size} value={size}>{size}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost" size="icon"
                                    className="size-7"
                                    onClick={() => table.setPageIndex(0)}
                                    disabled={!table.getCanPreviousPage()}
                                >
                                    <ChevronsLeft className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost" size="icon"
                                    className="size-7"
                                    onClick={() => table.previousPage()}
                                    disabled={!table.getCanPreviousPage()}
                                >
                                    <ChevronLeft className="size-4" />
                                </Button>
                                <span className="text-xs px-2">
                                    {totalPages === 0 ? 0 : pageIndex + 1} / {totalPages}
                                </span>
                                <Button
                                    variant="ghost" size="icon"
                                    className="size-7"
                                    onClick={() => table.nextPage()}
                                    disabled={!table.getCanNextPage()}
                                >
                                    <ChevronRight className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost" size="icon"
                                    className="size-7"
                                    onClick={() => table.setPageIndex(totalPages - 1)}
                                    disabled={!table.getCanNextPage()}
                                >
                                    <ChevronsRight className="size-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
