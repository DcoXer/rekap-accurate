import { Head, Link, router } from '@inertiajs/react';
import { FileSpreadsheet, TrendingUp } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Rekap Stok', href: '/rekap' }];

type RekapItem = {
    category_id: number;
    category_name: string;
    category_slug: string;
    total_nilai: number;
    total_qty: number;
    latest_upload_id: number | null;
};

type Props = {
    period: string;
    rekap: RekapItem[];
    grand_total: number;
};

function generatePeriodOptions() {
    const options = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(d);
        options.push({ value, label });
    }
    return options;
}

export default function Rekap({ period, rekap, grand_total }: Props) {
    const periodOptions = generatePeriodOptions();

    const periodLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
        new Date(period + '-02'),
    );

    function handlePeriodChange(e: React.ChangeEvent<HTMLSelectElement>) {
        router.get('/rekap', { period: e.target.value }, { preserveState: true });
    }

    const hasData = rekap.some((r) => r.total_nilai > 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rekap Stok" />

            <div className="flex flex-col gap-6 p-6">
                {/* Page header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Rekap Stok Komponen</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">PT. Cakra Raya Teknologi</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <a href={`/rekap/export/excel?period=${period}`}>
                            <Button variant="outline" size="sm">
                                <FileSpreadsheet className="mr-1.5 size-4" />
                                Export Excel
                            </Button>
                        </a>
                        <span className="text-muted-foreground text-sm font-medium">Periode:</span>
                        <Select value={period} onValueChange={(val) => router.get('/rekap', { period: val }, { preserveState: true })}>
                            <SelectTrigger className="w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {periodOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Grand total banner */}
                {hasData && (
                    <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-500 px-6 py-5 text-white shadow-md">
                        <div>
                            <p className="text-sm font-medium opacity-80">Total Nilai Stok</p>
                            <p className="mt-1 text-3xl font-bold tracking-tight">{formatRupiah(grand_total)}</p>
                            <p className="mt-0.5 text-xs opacity-70">{periodLabel}</p>
                        </div>
                        <TrendingUp className="size-10 opacity-20" />
                    </div>
                )}

                {/* Table */}
                <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">Rincian per Kategori — {periodLabel}</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                    <th className="px-5 py-3 text-left">No</th>
                                    <th className="px-5 py-3 text-left">Kategori</th>
                                    <th className="px-5 py-3 text-right">Total Nilai (IDR)</th>
                                    <th className="px-5 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {rekap.map((item, idx) => (
                                    <tr key={item.category_id} className="hover:bg-muted/20 transition-colors">
                                        <td className="text-muted-foreground px-5 py-3.5">{idx + 1}</td>
                                        <td className="px-5 py-3.5 font-medium">{item.category_name}</td>
                                        <td className="px-5 py-3.5 text-right font-mono">
                                            {item.total_nilai > 0 ? (
                                                <span className="font-semibold">{formatRupiah(item.total_nilai)}</span>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            {item.latest_upload_id ? (
                                                <Link href={`/summary/${item.latest_upload_id}`}>
                                                    <Button variant="outline" size="sm" className="h-7 text-xs">
                                                        Lihat Detail
                                                    </Button>
                                                </Link>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">Tidak ada data</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {rekap.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-muted-foreground px-5 py-12 text-center">
                                            <p className="font-medium">Tidak ada data untuk periode ini</p>
                                            <p className="mt-1 text-xs">Coba pilih periode lain atau upload file terlebih dahulu</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            {hasData && (
                                <tfoot>
                                    <tr className="border-t bg-muted/30">
                                        <td colSpan={2} className="px-5 py-3.5 text-right text-sm font-bold">
                                            GRAND TOTAL
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono text-sm font-bold">
                                            {formatRupiah(grand_total)}
                                        </td>
                                        <td />
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
