'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { 
  ServiceCatalog, 
  ProductCatalog, 
  Doctor, 
  Technician 
} from '@/types/database';
import { formatCurrency, cn } from '@/lib/utils';
import { 
  Settings, 
  Plus, 
  Edit3, 
  Trash2, 
  Search,
  CheckCircle2,
  XCircle
} from 'lucide-react';

type CatTab = 'servicios' | 'productos' | 'doctores' | 'tecnicos';

export default function CataloguesPage() {
  const [activeTab, setActiveTab] = useState<CatTab>('servicios');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  async function fetchData() {
    setLoading(true);
    let query;
    if (activeTab === 'servicios') query = supabase.from('servicios_catalogo').select('*').order('nombre');
    else if (activeTab === 'productos') query = supabase.from('productos_catalogo').select('*').order('nombre');
    else if (activeTab === 'doctores') query = supabase.from('doctores').select('*').order('nombre');
    else if (activeTab === 'tecnicos') query = supabase.from('tecnicos').select('*').order('nombre');

    if (query) {
      const { data } = await query;
      if (data) setData(data);
    }
    setLoading(false);
  }

  const filteredData = data.filter(item => 
    (item.nombre || item.servicio_nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.codigo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const TABS: { id: CatTab; label: string }[] = [
    { id: 'servicios', label: 'Servicios' },
    { id: 'productos', label: 'Productos' },
    { id: 'doctores', label: 'Doctores' },
    { id: 'tecnicos', label: 'Técnicos' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-syne">Catálogos del Sistema</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Configuración de insumos y personal</p>
        </div>
        <button className="flex items-center justify-center gap-2 bg-black text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95">
          <Plus className="w-4 h-4" />
          Añadir {activeTab.slice(0, -1)}
        </button>
      </div>

      <div className="flex gap-1 bg-dsn-bg p-1 rounded-2xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === tab.id 
                ? "bg-surface text-accent shadow-sm" 
                : "text-muted-foreground hover:text-dsn-text"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input 
          type="text"
          placeholder={`Buscar en ${activeTab}...`}
          className="w-full pl-11 pr-4 py-3.5 bg-surface border border-black/5 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-surface rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-dsn-bg/50 border-b border-black/5">
                <th className="px-6 py-4 text-left text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Nombre / Código</th>
                <th className="px-6 py-4 text-left text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Estado</th>
                {(activeTab === 'servicios' || activeTab === 'productos') && (
                  <th className="px-6 py-4 text-left text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Precio / Costo</th>
                )}
                {activeTab === 'doctores' && (
                  <th className="px-6 py-4 text-left text-[10px] uppercase tracking-widest font-bold text-muted-foreground">% Recuperación</th>
                )}
                <th className="px-6 py-4 text-right text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-6 py-6 h-12 bg-dsn-bg/10"></td>
                  </tr>
                ))
              ) : filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-dsn-bg/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-sm text-dsn-text">{item.nombre}</div>
                    {item.codigo && <div className="text-[10px] text-muted-foreground font-mono">{item.codigo}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      item.activo ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                    )}>
                      {item.activo ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {item.activo ? 'Activo' : 'Inactivo'}
                    </div>
                  </td>
                  {(activeTab === 'servicios' || activeTab === 'productos') && (
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-accent">{formatCurrency(item.price || item.precio)}</div>
                      <div className="text-[10px] text-muted-foreground font-medium">Costo: {formatCurrency(item.costo)}</div>
                    </td>
                  )}
                  {activeTab === 'doctores' && (
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-accent">{Math.round(item.pct_recuperacion * 100)}%</span>
                    </td>
                  )}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button className="p-2 hover:bg-black hover:text-white rounded-lg transition-all text-muted-foreground">
                         <Edit3 className="w-4 h-4" />
                       </button>
                       <button className="p-2 hover:bg-red-500 hover:text-white rounded-lg transition-all text-muted-foreground">
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
