import { Link, usePage } from '@inertiajs/react';
import { ClipboardList, History, LayoutGrid, Tag, Upload } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';

type NavItem = { title: string; href: string; icon: React.ElementType };

function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
    const { url } = usePage();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                            asChild
                            isActive={url === item.href || url.startsWith(item.href + '?')}
                            tooltip={{ children: item.title }}
                        >
                            <Link href={item.href} prefetch>
                                <item.icon />
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

export function AppSidebar() {
    const { url } = usePage();

    return (
        <Sidebar collapsible="offcanvas">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/rekap" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-2 py-0">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={url === '/rekap' || url.startsWith('/rekap?')}
                                tooltip={{ children: 'Dashboard' }}
                            >
                                <Link href="/rekap" prefetch>
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
                <NavGroup
                    label="Rekap Data"
                    items={[
                        { title: 'Upload File', href: '/upload', icon: Upload },
                        { title: 'Riwayat Rekap', href: '/history', icon: History },
                    ]}
                />
                <NavGroup
                    label="Stock Opname"
                    items={[
                        { title: 'Upload SO', href: '/so', icon: ClipboardList },
                        { title: 'Riwayat SO', href: '/so/history', icon: History },
                    ]}
                />
                <NavGroup
                    label="Pengaturan"
                    items={[
                        { title: 'Kelola Kategori', href: '/categories', icon: Tag },
                    ]}
                />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
