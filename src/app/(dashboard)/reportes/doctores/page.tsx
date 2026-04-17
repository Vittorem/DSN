'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Doctor } from '@/types/database';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  Users, 
  Calendar, 
  ArrowRight,
  Stethoscope,
  ChevronDown
} from 'lucide-react';

export default function ReportsDoctoresPage() {
  const [date, setDate] = useState(getTodayStr());
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [reportData, setReportData] = useState<any[]>([]);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDocId) fetchReport();
  }, [date, selectedDocId]);

  async function fetchDoctors() {
    const { data } = await supabase.from('doctores').select('*').eq('activo', true).order('nombre');
    if (data) setDoctors(data);
  }

  async function fetchReport() {
    setLoading(true);
    const { data } = await supabase
      .from('registro_servicios')
      .select('*')
      .eq('fecha', date)
      .eq('doctor_id', selectedDocId);
    
    if (data) setReportData(data);
    setLoading(false);
  }

  const selectedDoc = doctors.find(d => d.id === Number(selectedDocId));
  const totalCobrado = reportData.reduce((acc, r) => acc + r.importe_cobrado, 0);
  const recoveryPct = selectedDoc?.pct_recuperacion || 0;
  const dsnShare = totalCobrado * recoveryPct;
  const doctorShare = totalCobrado * (1 - recoveryPct);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-syne">Desglose por Doctor</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Cálculo de utilidad y pagos</p>
        </div>
        <div className="flex items-center gap-2">
           <input 
             type="date" 
             className="px-4 py-2 bg-surface border border-black/5 rounded-xl text-sm font-bold shadow-sm outline-none"
             value={date} 
             onChange={e => setDate(e.target.value)} 
          />
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6 overflow-hidden">
        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-2 block">Seleccionar Doctor</label>
        <div className="relative group max-w-md">
          <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
          <select 
            className="w-full pl-11 pr-10 py-3.5 bg-dsn-bg border border-black/5 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-bold appearance-none cursor-pointer"
            value={selectedDocId}
            onChange={e => setSelectedDocId(e.target.value)}
          >
            <option value="">— Seleccionar Doctor —</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        </div>
      </div>

      {selectedDocId && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-surface rounded-2xl border border-black/5 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-black/5">
                <h3 className="font-syne font-bold text-sm">Servicios Registrados</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                   <thead>
                     <tr className="bg-dsn-bg/30 text-[10px] uppercase font-bold text-muted-foreground">
                       <th className="px-6 py-4">Paciente</th>
                       <th className="px-6 py-4">Servicio</th>
                       <th className="px-6 py-4 text-right">Cobrado</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-black/5">
                     {reportData.length === 0 ? (
                       <tr><td colSpan={3} className="px-6 py-20 text-center text-xs text-muted-foreground font-bold uppercase tracking-widest">Sin servicios este día</td></tr>
                     ) : reportData.map((r, i) => (
                       <tr key={i} className="hover:bg-dsn-bg/30 transition-colors">
                         <td className="px-6 py-4 font-bold text-sm">{r.paciente_nombre}</td>
                         <td className="px-6 py-4 text-xs font-medium text-muted-foreground">{r.servicio_nombre}</td>
                         <td className="px-6 py-4 text-right font-bold font-syne">{formatCurrency(r.importe_cobrado)}</td>
                       </tr>
                     ))}
                   </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-6">
             <div className="bg-black text-white p-8 rounded-rl shadow-2xl relative overflow-hidden group">
               <div className="absolute -right-4 -top-4 w-32 h-32 bg-accent/20 rounded-full blur-3xl"></div>
               <h3 className="font-syne text-xl font-bold mb-8 relative z-10">Corte {selectedDoc?.nombre}</h3>
               
               <div className="space-y-6 relative z-10">
                 <div>
                   <p className="text-[10px] uppercase font-bold text-accent tracking-widest mb-1">Total Cobrado (Gross)</p>
                   <p className="text-3xl font-syne font-bold">{formatCurrency(totalCobrado)}</p>
                 </div>
                 
                 <div className="h-[1px] bg-white/10"></div>
                 
                 <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-muted tracking-widest mb-1">Recuperación DSN ({Math.round(recoveryPct*100)}%)</p>
                      <p className="text-lg font-syne font-bold text-white/80">{formatCurrency(dsnShare)}</p>
                    </div>
                 </div>

                 <div className="p-4 bg-accent rounded-xl shadow-lg shadow-accent/20">
                    <p className="text-[10px] uppercase font-bold text-white/60 tracking-widest mb-1 italic">Total a Entregar al Doctor</p>
                    <p className="text-2xl font-syne font-bold">{formatCurrency(doctorShare)}</p>
                 </div>
               </div>
             </div>

             <div className="bg-surface p-6 rounded-rl border border-black/5 shadow-sm text-center">
                <p className="text-[11px] text-muted-foreground mb-4">Exportar desglose para comprobante</p>
                <button className="w-full py-3 bg-dsn-bg hover:bg-black hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all">
                   Descargar Excel
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
