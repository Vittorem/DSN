'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Package, 
  ArrowDownCircle, 
  Wrench, 
  Users, 
  Grid3X3, 
  Hexagon, 
  Database,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { group: 'Principal', items: [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  ]},
  { group: 'Registro', items: [
    { name: 'Registro Servicios', href: '/servicios', icon: PlusCircle },
    { name: 'Registro Productos', href: '/productos', icon: Package },
    { name: 'Egresos Caja', href: '/egresos', icon: ArrowDownCircle },
    { name: 'Pagos Técnicos', href: '/tecnicos', icon: Wrench },
  ]},
  { group: 'Gestión', items: [
    { name: 'Pacientes', href: '/pacientes', icon: Users },
  ]},
  { group: 'Reportes', items: [
    { name: 'Corte Doctores', href: '/reportes/doctores', icon: Grid3X3 },
    { name: 'Corte de Caja', href: '/reportes/caja', icon: Hexagon },
  ]},
  { group: 'Admin', items: [
    { name: 'Catálogos', href: '/catalogos', icon: Database },
  ]},
];

export function Sidebar() {
  const pathname = usePathname();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-surface border-r border-black/5 h-screen sticky top-0">
      <div className="p-6 border-b border-black/5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center font-bold text-accent">DSN</div>
        <div>
          <div className="font-syne text-[13px] font-bold">DSN ✦</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Clínica Dental</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {NAV_ITEMS.map((section) => (
          <div key={section.group}>
            <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/60">{section.group}</div>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all group",
                      isActive 
                        ? "bg-accent/10 text-accent" 
                        : "text-dsn-text-muted hover:bg-surface-hover hover:text-dsn-text"
                    )}
                  >
                    <item.icon className={cn("w-4 h-4", isActive ? "text-accent" : "text-muted group-hover:text-dsn-text")} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-black/5">
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
