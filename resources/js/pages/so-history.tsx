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
    { title: 'Stock Opname', href: '/so' },
    { title: 'Riwayat SO', href: '/so/history' },
];

type SoUploadItem = {
    id: number;
    category: { id: number; name: string };
    original_filename: string;
    period_label: string;
    created_at: string;
};

type Category = { id: number; name: string };

type Props = {
    soUploads: SoUploadItem[];
    categories: Category[];
    filter_category_id: number | null;
};

export default function SoHistoryPage({ soUploads, categories, filter_category_id }: Props) {
    const [deleteTarget, setDeleteTarget] = useState<SoUploadItem | null>(null);

    function handleFilter(val: string) {
        router.get('/so/history', val && val !== 'all' ? { category_id: val } : {}, { preserveState: true });
    }

    function confirmDelete() {
        if (!deleteTarget) return;
        router.delete(`/so/${deleteTarget.id}`);
        setDeleteTarget(null);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Stock Opname" />

            <ConfirmDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus SO?"
                description={`File "${deleteTarget?.original_filename}" dan semua data SO-nya akan dihapus permanen. Aksi ini tidak bisa dibatalkan.`}
                confirmLabel="Ya, Hapus"
                onConfirm={confirmDelete}
            />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Riwayat Stock Opname</h1>
                        <p className="text-muted-foreground mt-0.5 text-sm">{soUploads.length} file tersimpan</p>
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
                        <Link href="/so">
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
                                    <th className="px-5 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {soUploads.map((item) => (
                                    <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <span className="bg-primary/10 text-primary rounded px-2 py-0.5 text-xs font-semibold">
                                                {item.category.name}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground max-w-[220px] truncate px-5 py-3.5 font-mono text-xs">
                                            {item.original_filename}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium">{item.period_label}</td>
                                        <td className="text-muted-foreground px-5 py-3.5 text-xs">{item.created_at}</td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-center gap-2">
                                                <Link href={`/so/${item.id}`}>
                                                    <Button variant="outline" size="sm" className="h-7 text-xs">Lihat</Button>
                                                </Link>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-xs text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                                    onClick={() => setDeleteTarget(item)}
                                                >
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {soUploads.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="text-muted-foreground px-5 py-12 text-center">
                                            <p className="font-medium">Belum ada data SO</p>
                                            <p className="mt-1 text-xs">
                                                <Link href="/so" className="text-primary underline-offset-2 hover:underline">
                                                    Upload file SO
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
