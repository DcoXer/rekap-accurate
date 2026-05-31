import { Head, useForm } from '@inertiajs/react';
import { CloudUpload, FileSpreadsheet } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { CategoryCombobox } from '@/components/category-combobox';
import InputError from '@/components/input-error';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rekap Stok', href: '/rekap' },
    { title: 'Upload File', href: '/upload' },
];

type Category = { id: number; name: string; slug: string };
type Props = { categories: Category[] };

export default function UploadPage({ categories }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm<{
        category_id: string;
        period_date: string;
        file: File | null;
    }>({
        category_id: '',
        period_date: new Date().toISOString().slice(0, 10),
        file: null,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post('/upload', { forceFormData: true, onSuccess: () => reset() });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Upload File XLS" />

            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Upload File Stok</h1>
                    <p className="text-muted-foreground mt-0.5 text-sm">
                        Upload file XLS export dari Accurate Desktop per kategori
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Form card */}
                    <div className="rounded-xl border bg-white shadow-sm dark:bg-card">
                        <div className="border-b px-5 py-4">
                            <h2 className="font-semibold">Upload File Baru</h2>
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                Pilih kategori dan file XLS dari Accurate Desktop
                            </p>
                        </div>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-5">
                            {/* Kategori */}
                            <div className="grid gap-1.5">
                                <Label className="text-sm font-medium">
                                    Kategori <span className="text-red-500">*</span>
                                </Label>
                                <CategoryCombobox
                                    categories={categories}
                                    value={data.category_id}
                                    onValueChange={(val) => setData('category_id', val)}
                                />
                                <InputError message={errors.category_id} />
                            </div>

                            {/* Tanggal Upload */}
                            <div className="grid gap-1.5">
                                <Label htmlFor="period_date" className="text-sm font-medium">
                                    Tanggal Upload <span className="text-red-500">*</span>
                                </Label>
                                <input
                                    id="period_date"
                                    type="date"
                                    value={data.period_date}
                                    onChange={(e) => setData('period_date', e.target.value)}
                                    className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full rounded-md border px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]"
                                />
                                <InputError message={errors.period_date} />
                            </div>

                            {/* File input */}
                            <div className="grid gap-1.5">
                                <Label htmlFor="file" className="text-sm font-medium">
                                    File XLS <span className="text-red-500">*</span>
                                </Label>
                                <label
                                    htmlFor="file"
                                    className={`border-input hover:bg-muted/30 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
                                        data.file ? 'border-primary/50 bg-primary/5' : ''
                                    }`}
                                >
                                    {data.file ? (
                                        <>
                                            <FileSpreadsheet className="text-primary size-8" />
                                            <div>
                                                <p className="text-sm font-medium">{data.file.name}</p>
                                                <p className="text-muted-foreground text-xs">
                                                    {(data.file.size / 1024).toFixed(1)} KB
                                                </p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <CloudUpload className="text-muted-foreground size-8" />
                                            <div>
                                                <p className="text-sm font-medium">Klik untuk pilih file</p>
                                                <p className="text-muted-foreground text-xs">XLS / XLSX, maks 5MB</p>
                                            </div>
                                        </>
                                    )}
                                    <input
                                        id="file"
                                        type="file"
                                        accept=".xls,.xlsx"
                                        onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                                        className="hidden"
                                    />
                                </label>
                                <InputError message={errors.file} />
                            </div>

                            <Button type="submit" disabled={processing} className="mt-1 w-full">
                                {processing ? (
                                    <>
                                        <Spinner className="mr-2 size-4" />
                                        Memproses file...
                                    </>
                                ) : (
                                    <>
                                        <CloudUpload className="mr-2 size-4" />
                                        Upload & Proses
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>

                    {/* Info card */}
                    <div className="rounded-xl border bg-muted/30 p-5">
                        <h3 className="font-semibold">Petunjuk Upload</h3>
                        <ul className="text-muted-foreground mt-3 flex flex-col gap-2 text-sm">
                            <li className="flex gap-2">
                                <span className="text-primary font-bold">1.</span>
                                Pilih kategori yang sesuai dengan file XLS yang akan diupload
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary font-bold">2.</span>
                                Upload file XLS hasil export dari <strong>Accurate Desktop</strong>
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary font-bold">3.</span>
                                Sistem akan otomatis memparse data stok dan periode dari file
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary font-bold">4.</span>
                                Setelah selesai, Anda akan diarahkan ke halaman summary
                            </li>
                        </ul>
                        <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-200">
                            <strong>Catatan:</strong> Upload baru tidak menghapus data lama. Semua history tersimpan dan bisa dilihat di halaman History.
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
