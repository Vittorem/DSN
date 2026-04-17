'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  Menu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function BottomNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const NAV_ITEMS = [
    { name: 'Inicio', href: '/', icon: LayoutDashboard },
    { name: 'Servicios', href: '/servicios', icon: PlusCircle },
    { name: 'Pacientes', href: '/pacientes', icon: Users },
  ];

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-black/5 pb-safe z-50">
        <div className="flex justify-around items-center h-16">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-4 transition-all",
                  isActive ? "text-accent" : "text-muted-foreground"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{item.name}</span>
              </Link>
            );
          })}
          
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex flex-col items-center gap-1 px-4 text-muted-foreground"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Menú</span>
          </button>
        </div>
      </nav>

      {/* Basic Mobile Menu Overlay - To be expanded later if needed */}
      {menuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[49] animate-in fade-in duration-200"
          onClick={() => setMenuOpen(false)}
        >
          <div 
            className="absolute bottom-16 left-2 right-2 bg-surface rounded-t-2xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-syne font-bold mb-4">Más opciones</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/productos" className="p-4 bg-dsn-bg rounded-xl text-center text-[13px] font-bold" onClick={() => setMenuOpen(false)}>Productos</Link>
              <Link href="/egresos" className="p-4 bg-dsn-bg rounded-xl text-center text-[13px] font-bold" onClick={() => setMenuOpen(false)}>Egresos</Link>
              <Link href="/tecnicos" className="p-4 bg-dsn-bg rounded-xl text-center text-[13px] font-bold" onClick={() => setMenuOpen(false)}>Técnicos</Link>
              <Link href="/reportes/caja" className="p-4 bg-dsn-bg rounded-xl text-center text-[13px] font-bold" onClick={() => setMenuOpen(false)}>Reportes</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
