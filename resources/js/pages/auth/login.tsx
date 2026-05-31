import { Form, Head } from '@inertiajs/react';
import { BarChart3, Box, ClipboardList, TrendingUp } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const features = [
    { icon: BarChart3, text: 'Rekap stok komponen real-time' },
    { icon: Box, text: 'Manajemen kategori & upload XLS' },
    { icon: ClipboardList, text: 'Stock opname & export PDF' },
    { icon: TrendingUp, text: 'Laporan nilai inventori per periode' },
];

export default function Login({ status }: Props) {
    return (
        <>
            <Head title="Masuk" />

            <div className="flex min-h-screen">
                {/* Left panel */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-emerald-800 p-10 text-white lg:flex lg:w-1/2 xl:w-3/5">
                    {/* Background decoration */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-emerald-700/50" />
                        <div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-emerald-900/60" />
                        <div className="absolute top-1/2 left-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-700/20" />
                        {/* Grid pattern */}
                        <svg className="absolute inset-0 h-full w-full opacity-5" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#grid)" />
                        </svg>
                    </div>

                    {/* Company name */}
                    <div className="relative">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                                <Box className="size-5 text-white" />
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-widest text-emerald-200">Sistem Rekap Data Automatis</p>
                            </div>
                        </div>
                    </div>

                    {/* Center content */}
                    <div className="relative space-y-8">
                        <div>
                            <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                                Rekap data inventori komponen internal dengan mudah. <br />
                            </h1>
                            <p className="mt-4 text-base text-emerald-100/80 xl:text-lg">
                                Kok mau sih serba manual? Gua sih ga mao.<br />
                                Jangan jadi budak korporate ya, ngerjain semua pekerjaan manual. <br />
                                Mending pake sistem rekap data otomatis. Dijamin AAAWWW. <br />
                            </p>
                        </div>

                        <ul className="space-y-3">
                            {features.map(({ icon: Icon, text }) => (
                                <li key={text} className="flex items-center gap-3">
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white/10">
                                        <Icon className="size-4 text-emerald-200" />
                                    </div>
                                    <span className="text-sm text-emerald-100">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Bottom */}
                    <div className="relative">
                        <p className="text-xs text-emerald-400">© {new Date().getFullYear()} Sistem Rekap Data Automatis. Internal use only.</p>
                    </div>
                </div>

                {/* Right panel — login form */}
                <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 p-6 dark:bg-zinc-950 sm:p-10">
                    <div className="w-full max-w-sm">
                        {/* Mobile logo */}
                        <div className="mb-8 flex items-center gap-2 lg:hidden">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-700">
                                <Box className="size-4 text-white" />
                            </div>
                            <span className="font-semibold text-gray-900 dark:text-white">Rekap Data Automatis</span>
                        </div>

                        <div className="mb-8">
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Selamat datang</h2>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Masuk dengan akun yang diberikan oleh admin</p>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="space-y-5"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="nama@perusahaan.com"
                                            className="bg-white dark:bg-zinc-900"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Password
                                        </Label>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder="••••••••"
                                            className="bg-white dark:bg-zinc-900"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox id="remember" name="remember" tabIndex={3} />
                                        <Label htmlFor="remember" className="text-sm text-gray-600 dark:text-gray-400">
                                            Ingat saya
                                        </Label>
                                    </div>

                                    <Button
                                        type="submit"
                                        tabIndex={4}
                                        disabled={processing}
                                        className="w-full bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                    >
                                        {processing && <Spinner />}
                                        Masuk
                                    </Button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </>
    );
}
