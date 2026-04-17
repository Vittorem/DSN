'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  Hexagon, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  Download,
  Filter
} from 'lucide-react';

export default function ReportsCajaPage() {
  const [date, setDate] = useState(getTodayStr());
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    ingresos: 0,
    ventas: 0,
    egresos: 0,
    utilidad: 0,
    detalles: [] as any[]
  });

  useEffect(() => {
    fetchCorte();
  }, [date]);

  async function fetchCorte() {
    setLoading(true);
    const [srvs, prods, egrs] = await Promise.all([
      supabase.from('registro_servicios').select('*').eq('fecha', date),
      supabase.from('registro_productos').select('*').eq('fecha', date),
      supabase.from('egresos_caja').select('*').eq('fecha', date),
    ]);

    const totalIngresos = (srvs.data || []).reduce((acc, r) => acc + r.importe_cobrado, 0);
    const totalVentas = (prods.data || []).reduce((acc, r) => acc + r.importe_cobrado, 0);
    const totalEgresos = (egrs.data || []).reduce((acc, r) => acc + r.monto, 0);
    
    // Recovery Logic: In services, it's the fixed pct. In products, it's paid - cost.
    const utilSrv = (srvs.data || []).reduce((acc, r) => acc + r.utilidad, 0);
    const utilProd = (prods.data || []).reduce((acc, r) => acc + (r.importe_cobrado - (r.costo * r.cantidad)), 0);

    setData({
      ingresos: totalIngresos,
      ventas: totalVentas,
      egresos: totalEgresos,
      utilidad: utilSrv + utilProd - totalEgresos,
      detalles: [
        ...(srvs.data || []).map(r => ({ ...r, type: 'servicio' })),
        ...(prods.data || []).map(r => ({ ...r, type: 'producto' })),
        ...(egrs.data || []).map(r => ({ ...r, type: 'egreso' })),
      ].sort((a,b) => (a.hora || '00:00') > (b.hora || '00:00') ? 1 : -1)
    });
    setLoading(false);
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-syne">Corte de Caja</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Estado financiero diario</p>
        </div>
        <div className="flex items-center gap-2">
           <div className="relative">
             <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
             <input 
               type="date" 
               className="pl-10 pr-4 py-2 bg-surface border border-black/5 rounded-xl text-sm font-bold shadow-sm outline-none focus:border-accent"
               value={date} 
               onChange={e => setDate(e.target.value)} 
             />
           </div>
           <button className="p-2 bg-black text-white rounded-xl hover:scale-105 transition-all shadow-lg active:scale-95">
             <Download className="w-5 h-5" />
           </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         <SummaryCard label="Ingresos (Srv)" value={data.ingresos} icon={ArrowUpRight} color="text-blue-600" bg="bg-blue-50" />
         <SummaryCard label="Ventas (Prod)" value={data.ventas} icon={DollarSign} color="text-purple-600" bg="bg-purple-50" />
         <SummaryCard label="Egresos" value={data.egresos} icon={ArrowDownRight} color="text-red-600" bg="bg-red-50" />
         <SummaryCard label="Utilidad DSN" value={data.utilidad} icon={Hexagon} color="text-green-600" bg="bg-green-50" isStrong />
      </div>

      {/* Details List */}
      <div className="bg-surface rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-black/5 flex items-center justify-between">
          <h3 className="font-syne font-bold text-sm">Desglose de Movimientos</h3>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{data.detalles.length} Operaciones</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
             <thead>
               <tr className="bg-dsn-bg/30 text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                 <th className="px-6 py-4">Hora</th>
                 <th className="px-6 py-4">Tipo</th>
                 <th className="px-6 py-4">Descripción / Concepto</th>
                 <th className="px-6 py-4 text-right">Monto</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-black/5">
                {loading ? (
                  Array(5).fill(0).map((_, i) => <tr key={i} className="h-16 animate-pulse bg-dsn-bg/10"></tr>)
                ) : data.detalles.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-20 text-center text-xs text-muted-foreground uppercase font-bold tracking-widest">Sin movimientos registrados</td></tr>
                ) : data.detalles.map((item, i) => (
                  <tr key={i} className="hover:bg-dsn-bg/30 transition-colors">
                    <td className="px-6 py-4 text-[11px] font-medium text-muted-foreground">{item.hora || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider",
                        item.type === 'servicio' ? "bg-blue-50 text-blue-600" : 
                        item.type === 'producto' ? "bg-purple-50 text-purple-600" : "bg-red-50 text-red-600"
                      )}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold">{item.servicio_nombre || item.producto_nombre || item.descripcion}</div>
                      <div className="text-[10px] text-muted-foreground">{item.paciente_nombre || item.proveedor || ''}</div>
                    </td>
                    <td className={cn(
                      "px-6 py-4 text-right font-bold font-syne",
                      item.type === 'egreso' ? "text-red-500" : "text-dsn-text"
                    )}>
                      {item.type === 'egreso' ? '-' : ''}{formatCurrency(item.importe_cobrado || item.monto || item.total)}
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

function SummaryCard({ label, value, icon: Icon, color, bg, isStrong }: any) {
  return (
    <div className={cn(
      "p-6 rounded-rl border border-black/5 shadow-sm flex flex-col gap-4",
      isStrong ? "bg-black text-white border-0" : "bg-surface"
    )}>
      <div className={cn("p-2 rounded-lg w-fit", bg || "bg-dsn-bg")}>
        <Icon className={cn("w-5 h-5", color || "text-dsn-text")} />
      </div>
      <div>
        <p className={cn("text-[10px] uppercase tracking-widest font-bold", isStrong ? "text-accent" : "text-muted-foreground")}>{label}</p>
        <p className="text-2xl font-syne font-bold mt-1">{formatCurrency(value)}</p>
      </div>
    </div>
  );
}
