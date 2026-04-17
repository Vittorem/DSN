'use client';

import { usePathname } from 'next/navigation';
import { User, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getUserProfile } from '@/lib/auth';

const PAGE_NAMES: Record<string, string> = {
  '/': 'Dashboard',
  '/servicios': 'Registro de Servicios',
  '/productos': 'Registro de Productos',
  '/egresos': 'Egresos de Caja',
  '/tecnicos': 'Pagos a Técnicos',
  '/pacientes': 'Gestión de Pacientes',
  '/reportes/doctores': 'Corte por Doctor',
  '/reportes/caja': 'Corte de Caja',
  '/catalogos': 'Catálogos del Sistema',
};

export function Navbar() {
  const pathname = usePathname();
  const pageTitle = PAGE_NAMES[pathname] || 'DSN Clínica Dental';
  const [profile, setProfile] = useState<{nombre: string, rol: string} | null>(null);

  useEffect(() => {
    getUserProfile().then(p => setProfile(p));
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 h-16 bg-surface/80 backdrop-blur-md border-b border-black/5 z-40 px-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="font-syne text-lg font-bold tracking-tight truncate max-w-[200px] sm:max-w-none">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-2 text-muted-foreground hover:bg-dsn-bg rounded-lg transition-all relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
        </button>
        <div className="h-8 w-[1px] bg-black/5 mx-2"></div>
        <div className="flex items-center gap-3 pl-2">
          <div className="hidden sm:block text-right">
            <div className="text-[12px] font-bold">{profile?.nombre || 'Cargando...'}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{profile?.rol || 'Rol'}</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
}
