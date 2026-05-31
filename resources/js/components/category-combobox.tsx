import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

type Category = { id: number; name: string; slug: string };

type Props = {
    categories: Category[];
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
};

export function CategoryCombobox({
    categories,
    value,
    onValueChange,
    placeholder = '-- Pilih Kategori --',
}: Props) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const selected = categories.find((c) => String(c.id) === value);

    const filtered = search.trim()
        ? categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
        : categories;

    // Close on outside click
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setSearch('');
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Focus search input when opened
    useEffect(() => {
        if (open) {
            setTimeout(() => searchRef.current?.focus(), 50);
        }
    }, [open]);

    function handleSelect(cat: Category) {
        onValueChange(String(cat.id));
        setOpen(false);
        setSearch('');
    }

    return (
        <div ref={containerRef} className="relative w-full">
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className={cn(
                    'border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]',
                    !selected && 'text-muted-foreground',
                )}
            >
                <span className="flex items-center gap-2 truncate">
                    {selected ? (
                        <>
                            <Tag className="text-muted-foreground size-3.5 shrink-0" />
                            {selected.name}
                        </>
                    ) : (
                        placeholder
                    )}
                </span>
                <ChevronDown
                    className={cn('text-muted-foreground size-4 shrink-0 transition-transform duration-150', open && 'rotate-180')}
                />
            </button>

            {/* Dropdown */}
            {open && (
                <div className="bg-popover text-popover-foreground absolute top-full left-0 z-50 mt-1 w-full rounded-md border shadow-md">
                    {/* Search */}
                    <div className="border-b p-2">
                        <div className="flex items-center gap-2 rounded-sm px-2">
                            <Search className="text-muted-foreground size-3.5 shrink-0" />
                            <input
                                ref={searchRef}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kategori..."
                                className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
                            />
                        </div>
                    </div>

                    {/* List */}
                    <ul className="max-h-56 overflow-y-auto p-1">
                        {filtered.length === 0 ? (
                            <li className="text-muted-foreground px-3 py-4 text-center text-sm">
                                Kategori tidak ditemukan
                            </li>
                        ) : (
                            filtered.map((cat) => {
                                const isSelected = String(cat.id) === value;
                                return (
                                    <li key={cat.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelect(cat)}
                                            className={cn(
                                                'focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none',
                                                isSelected && 'bg-accent text-accent-foreground font-medium',
                                            )}
                                        >
                                            <Tag className="text-muted-foreground size-3.5 shrink-0" />
                                            <span className="flex-1 text-left">{cat.name}</span>
                                            {isSelected && <Check className="text-primary size-3.5 shrink-0" />}
                                        </button>
                                    </li>
                                );
                            })
                        )}
                    </ul>

                    {/* Empty state */}
                    {categories.length === 0 && (
                        <div className="text-muted-foreground px-3 py-4 text-center text-sm">
                            Belum ada kategori.{' '}
                            <a href="/categories" className="text-primary underline">
                                Tambah dulu
                            </a>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
