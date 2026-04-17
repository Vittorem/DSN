'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Technician } from '@/types/database';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  Wrench, 
  Trash2, 
  Save, 
  History,
  User,
  Activity,
  Calendar
} from 'lucide-react';

export default function TechnicianPaymentsPage() {
  const [loading, setLoading] = useState(false);
  const [tecnicoList, setTecnicoList] = useState<Technician[]>([]);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);

  // Form
  const [date, setDate] = useState(getTodayStr());
  const [selectedTecId, setSelectedTecId] = useState('');
  const [trabajo, setTrabajo] = useState('');
  const [paciente, setPaciente] = useState('');
  const [total, setTotal] = useState(0);
  const [pagado, setPagado] = useState(0);
  const [entrega, setEntrega] = useState(getTodayStr());

  useEffect(() => {
    fetchCatalogs();
    fetchRecentPayments();
  }, []);

  async function fetchCatalogs() {
    const { data } = await supabase.from('tecnicos').select('*').eq('activo', true).order('nombre');
    if (data) setTecnicoList(data);
  }

  async function fetchRecentPayments() {
    const { data } = await supabase
      .from('pagos_tecnicos')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setRecentPayments(data);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const tec = tecnicoList.find(t => t.id === Number(selectedTecId));
    if (!tec || !total) return;

    setLoading(true);
    const dateObj = new Date(date + 'T00:00:00');
    const { error } = await supabase.from('pagos_tecnicos').insert([{
      fecha: date,
      tecnico_id: tec.id,
      tecnico_nombre: tec.nombre,
      trabajo_realizado: trabajo,
      paciente_nombre: paciente,
      total: total,
      importe_pagado: pagado,
      saldo: Math.max(0, total - pagado),
      fecha_entrega: entrega,
      mes: dateObj.getMonth() + 1,
      anio: dateObj.getFullYear()
    }]);

    if (!error) {
      setTrabajo('');
      setPaciente('');
      setTotal(0);
      setPagado(0);
      fetchRecentPayments();
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-syne font-bold text-lg mb-6 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-orange-500" />
            Registro de Pago a Técnico
          </h2>

          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Técnico</label>
              <select 
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-orange-500 appearance-none"
                value={selectedTecId}
                onChange={(e) => setSelectedTecId(e.target.value)}
                required
              >
                <option value="">— Seleccionar Técnico —</option>
                {tecnicoList.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Fecha de Registro</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Trabajo Realizado</label>
              <div className="relative">
                <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input 
                  type="text"
                  placeholder="Ej. Corona de circonia, Placa parcial..."
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-orange-500"
                  value={trabajo}
                  onChange={(e) => setTrabajo(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Paciente</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="text" value={paciente} onChange={e => setPaciente(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Fecha de Entrega</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="date" value={entrega} onChange={e => setEntrega(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Total del Trabajo</label>
              <input type="number" value={total} onChange={e => setTotal(Number(e.target.value))} className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm font-bold" required />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Importe Pagado Hoy</label>
              <input type="number" value={pagado} onChange={e => setPagado(Number(e.target.value))} className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm font-bold text-green-600" />
            </div>

            <div className="md:col-span-2 p-4 bg-orange-50 rounded-xl border border-orange-100 mb-2">
               <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-orange-800">
                  <span>Saldo de este registro</span>
                  <span className="text-sm font-syne">{formatCurrency(total - pagado)}</span>
               </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="md:col-span-2 py-4 bg-orange-500 hover:bg-black text-white rounded-2xl font-bold shadow-xl shadow-orange-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Guardando...' : 'Confirmar Pago'}
            </button>
          </form>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6 max-h-[700px] overflow-hidden flex flex-col">
        <h3 className="font-syne font-bold mb-6 flex items-center gap-2">
          <History className="w-4 h-4 text-muted-foreground" />
          Últimos Pagos
        </h3>
        <div className="space-y-4 flex-1 overflow-y-auto pr-2">
          {recentPayments.map((p) => (
            <div key={p.id} className="p-4 bg-dsn-bg rounded-xl border border-black/5">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-dsn-text">{p.tecnico_nombre}</span>
                <span className="text-xs font-bold text-accent">{formatCurrency(p.importe_pagado)}</span>
              </div>
              <p className="text-[10px] text-muted-foreground truncate">{p.trabajo_realizado}</p>
              <div className="mt-2 text-[9px] font-bold uppercase tracking-wider flex justify-between">
                <span className={p.saldo > 0 ? "text-red-500" : "text-green-600"}>{p.saldo > 0 ? `Saldo: ${formatCurrency(p.saldo)}` : 'Pagado'}</span>
                <span className="text-muted-foreground/50">{p.fecha}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
