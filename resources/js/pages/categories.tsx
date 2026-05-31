import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { Trash2, Plus, Tag } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import { ConfirmDialog } from '@/components/confirm-dialog';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rekap Stok', href: '/rekap' },
    { title: 'Kelola Kategori', href: '/categories' },
];

type Category = { id: number; name: string; slug: string; uploads_count: number };
type Props = { categories: Category[] };

export default function CategoriesPage({ categories }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({ name: '' });
    const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/categories', { onSuccess: () => reset() });
    }

    function confirmDelete() {
        if (!deleteTarget) return;
        router.delete(`/categories/${deleteTarget.id}`);
        setDeleteTarget(null);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Kategori" />

            <ConfirmDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Kategori?"
                description={`Kategori "${deleteTarget?.name}" dan semua upload beserta data summary-nya akan dihapus permanen. Aksi ini tidak bisa dibatalkan.`}
                confirmLabel="Ya, Hapus"
                onConfirm={confirmDelete}
            />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Kelola Kategori</h1>
                    <p className="text-muted-foreground mt-0.5 text-sm">Tambah atau hapus kategori stok komponen</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                        <div className="border-b px-5 py-4">
                            <h2 className="font-semibold">Tambah Kategori Baru</h2>
                        </div>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
                            <div className="grid gap-1.5">
                                <Label htmlFor="name">Nama Kategori</Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="contoh: ABB, Schneider, Siemens..."
                                    autoComplete="off"
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>
                            <Button type="submit" disabled={processing} className="w-full">
                                {processing ? (
                                    <><Spinner className="mr-2 size-4" />Menyimpan...</>
                                ) : (
                                    <><Plus className="mr-2 size-4" />Tambah Kategori</>
                                )}
                            </Button>
                        </form>
                    </div>

                    <div className="rounded-xl border bg-muted/30 p-5">
                        <div className="flex items-center gap-2">
                            <Tag className="text-primary size-5" />
                            <h3 className="font-semibold">Tentang Kategori</h3>
                        </div>
                        <ul className="text-muted-foreground mt-3 flex flex-col gap-2 text-sm">
                            <li className="flex gap-2"><span className="text-primary font-bold">·</span>Kategori digunakan untuk mengklasifikasikan file XLS upload</li>
                            <li className="flex gap-2"><span className="text-primary font-bold">·</span>Satu kategori bisa punya banyak file upload (per periode)</li>
                            <li className="flex gap-2"><span className="text-primary font-bold">·</span>Menghapus kategori akan menghapus semua data upload & summary-nya</li>
                        </ul>
                    </div>
                </div>

                <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <h2 className="font-semibold">Daftar Kategori</h2>
                        <span className="text-muted-foreground text-sm">{categories.length} kategori</span>
                    </div>
                    {categories.length === 0 ? (
                        <div className="text-muted-foreground px-5 py-12 text-center">
                            <Tag className="mx-auto mb-3 size-8 opacity-30" />
                            <p className="font-medium">Belum ada kategori</p>
                            <p className="mt-1 text-xs">Tambahkan kategori pertama di form sebelah kiri</p>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {categories.map((cat) => (
                                <li key={cat.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary/10 flex size-8 items-center justify-center rounded-md">
                                            <Tag className="text-primary size-4" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{cat.name}</p>
                                            <p className="text-muted-foreground text-xs">
                                                {cat.uploads_count} upload · slug: <span className="font-mono">{cat.slug}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                        onClick={() => setDeleteTarget(cat)}
                                        title="Hapus kategori"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
