'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Patient } from '@/types/database';
import { formatCurrency, cn } from '@/lib/utils';
import { 
  Search, 
  UserPlus, 
  Phone, 
  Mail, 
  Calendar, 
  AlertCircle,
  ChevronRight
} from 'lucide-react';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  async function fetchPatients() {
    setLoading(true);
    const { data, error } = await supabase
      .from('pacientes')
      .select('*')
      .order('nombre_completo');
    
    if (data) setPatients(data);
    setLoading(false);
  }

  const filteredPatients = patients.filter(p => 
    p.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.telefono?.includes(searchTerm) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-syne">Lista de Pacientes</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Gestión y Saldos</p>
        </div>
        <button className="flex items-center justify-center gap-2 bg-accent text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-accent/20 active:scale-95 transition-all">
          <UserPlus className="w-4 h-4" />
          Nuevo Paciente
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
        <input 
          type="text"
          placeholder="Buscar por nombre, teléfono o email..."
          className="w-full pl-11 pr-4 py-3.5 bg-surface border border-black/5 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Patient List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-surface h-48 rounded-2xl border border-black/5 animate-pulse"></div>
          ))
        ) : filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <div key={patient.id} className="bg-surface rounded-2xl border border-black/5 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-syne font-bold text-dsn-text group-hover:text-accent transition-colors">{patient.nombre_completo}</h3>
                  <p className="text-[11px] text-muted-foreground font-medium flex items-center gap-1.5 mt-1">
                    <Calendar className="w-3 h-3" />
                    {patient.fecha_nacimiento || 'Fecha no registrada'}
                  </p>
                </div>
                <div className={cn(
                  "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                  patient.saldo_deudor > 0 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                )}>
                  {patient.saldo_deudor > 0 ? 'Con Saldo' : 'Al Corriente'}
                </div>
              </div>

              <div className="space-y-2 mb-6">
                {patient.telefono && (
                  <div className="flex items-center gap-3 text-xs text-dsn-text-muted">
                    <div className="p-1.5 bg-dsn-bg rounded-lg"><Phone className="w-3 h-3" /></div>
                    {patient.telefono}
                  </div>
                )}
                {patient.email && (
                  <div className="flex items-center gap-3 text-xs text-dsn-text-muted">
                    <div className="p-1.5 bg-dsn-bg rounded-xl"><Mail className="w-3 h-3" /></div>
                    {patient.email}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-black/5">
                <div>
                  <p className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground/60">Saldo Deudor</p>
                  <p className={cn("text-base font-syne font-bold", patient.saldo_deudor > 0 ? "text-red-600" : "text-dsn-text")}>
                    {formatCurrency(patient.saldo_deudor)}
                  </p>
                </div>
                <button className="p-2 bg-dsn-bg hover:bg-black hover:text-white rounded-xl transition-all">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-dsn-bg rounded-full flex items-center justify-center mx-auto text-muted">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <p className="font-syne font-bold">No se encontraron pacientes</p>
              <p className="text-xs text-muted-foreground">Intenta con otros términos de búsqueda</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
