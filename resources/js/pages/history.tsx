import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/confirm-dialog';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rekap Stok', href: '/rekap' },
    { title: 'Riwayat Rekap', href: '/history' },
];

type UploadItem = {
    id: number;
    category: { id: number; name: string };
    original_filename: string;
    period_date: string | null;
    period_label: string | null;
    status: 'processing' | 'done' | 'failed';
    created_at: string;
};

type Category = { id: number; name: string };

type Props = {
    uploads: UploadItem[];
    categories: Category[];
    filter_category_id: number | null;
};

function StatusBadge({ status }: { status: string }) {
    if (status === 'done')
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                <span className="size-1.5 rounded-full bg-green-500" />
                Selesai
            </span>
        );
    if (status === 'failed')
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-400">
                <span className="size-1.5 rounded-full bg-red-500" />
                Gagal
            </span>
        );
    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
            <span className="size-1.5 animate-pulse rounded-full bg-yellow-500" />
            Proses...
        </span>
    );
}

export default function HistoryPage({ uploads, categories, filter_category_id }: Props) {
    const [deleteTarget, setDeleteTarget] = useState<UploadItem | null>(null);

    function handleFilter(val: string) {
        router.get('/history', val && val !== 'all' ? { category_id: val } : {}, { preserveState: true });
    }

    function confirmDelete() {
        if (!deleteTarget) return;
        router.delete(`/history/${deleteTarget.id}`);
        setDeleteTarget(null);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Rekap" />

            <ConfirmDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Upload?"
                description={`File "${deleteTarget?.original_filename}" dan semua data summary-nya akan dihapus permanen. Aksi ini tidak bisa dibatalkan.`}
                confirmLabel="Ya, Hapus"
                onConfirm={confirmDelete}
            />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Riwayat Rekap</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">{uploads.length} file tersimpan</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Select
                            value={filter_category_id ? String(filter_category_id) : 'all'}
                            onValueChange={handleFilter}
                        >
                            <SelectTrigger className="w-44">
                                <SelectValue placeholder="Semua Kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Kategori</SelectItem>
                                {categories.map((cat) => (
                                    <SelectItem key={cat.id} value={String(cat.id)}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Link href="/upload">
                            <Button size="sm">
                                <Plus className="mr-1.5 size-4" />
                                Upload Baru
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                    <th className="px-5 py-3 text-left">Kategori</th>
                                    <th className="px-5 py-3 text-left">Nama File</th>
                                    <th className="px-5 py-3 text-left">Periode</th>
                                    <th className="px-5 py-3 text-left">Tanggal Upload</th>
                                    <th className="px-5 py-3 text-center">Status</th>
                                    <th className="px-5 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {uploads.map((upload) => (
                                    <tr key={upload.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <span className="bg-primary/10 text-primary rounded px-2 py-0.5 text-xs font-semibold">
                                                {upload.category.name}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground max-w-[220px] truncate px-5 py-3.5 font-mono text-xs">
                                            {upload.original_filename}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium">{upload.period_label ?? '-'}</td>
                                        <td className="text-muted-foreground px-5 py-3.5 text-xs">{upload.created_at}</td>
                                        <td className="px-5 py-3.5 text-center">
                                            <StatusBadge status={upload.status} />
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-center gap-2">
                                                {upload.status === 'done' && (
                                                    <Link href={`/summary/${upload.id}`}>
                                                        <Button variant="outline" size="sm" className="h-7 text-xs">Lihat</Button>
                                                    </Link>
                                                )}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-xs text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                                    onClick={() => setDeleteTarget(upload)}
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {uploads.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-5 py-12 text-center">
                                            <p className="font-medium">Belum ada upload</p>
                                            <p className="mt-1 text-xs">
                                                <Link href="/upload" className="text-primary underline-offset-2 hover:underline">
                                                    Upload file pertama
                                                </Link>{' '}
                                                untuk memulai
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
