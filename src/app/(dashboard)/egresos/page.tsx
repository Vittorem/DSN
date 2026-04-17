'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  ArrowDownCircle, 
  Trash2, 
  Save, 
  History,
  Store,
  Receipt,
  Search
} from 'lucide-react';

export default function ExpensesPage() {
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [date, setDate] = useState(getTodayStr());
  const [description, setDescription] = useState('');
  const [provider, setProvider] = useState('');
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [realizo, setRealizo] = useState('Recepción');
  const [invoice, setInvoice] = useState('');

  useEffect(() => {
    fetchTodayExpenses();
  }, []);

  async function fetchTodayExpenses() {
    const { data } = await supabase
      .from('egresos_caja')
      .select('*')
      .eq('fecha', getTodayStr())
      .order('created_at', { ascending: false });
    if (data) setExpenses(data);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    setLoading(true);
    const { error } = await supabase.from('egresos_caja').insert([{
      fecha: date,
      descripcion: description,
      proveedor: provider,
      monto: amount,
      medio_pago: paymentMethod,
      realizo,
      no_factura: invoice
    }]);

    if (!error) {
      setDescription('');
      setAmount(0);
      setProvider('');
      setInvoice('');
      fetchTodayExpenses();
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-syne font-bold text-lg mb-6 flex items-center gap-2">
            <ArrowDownCircle className="w-5 h-5 text-red-500" />
            Registrar Egreso de Caja
          </h2>

          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Descripción del Gasto</label>
              <input 
                type="text"
                placeholder="Ej. Compra de anestesia, Pago de luz..."
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm font-medium outline-none focus:border-red-500"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Proveedor</label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input 
                  type="text"
                  placeholder="Nombre del proveedor"
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-red-500"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">No. Factura / Recibo</label>
              <div className="relative">
                <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input 
                  type="text"
                  placeholder="Opcional"
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-red-500"
                  value={invoice}
                  onChange={(e) => setInvoice(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Monto</label>
              <input 
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm font-bold text-red-600 outline-none focus:border-red-500"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Medio de Pago</label>
              <select 
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-red-500 appearance-none"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option>Efectivo</option>
                <option>Tarjeta</option>
                <option>Transferencia</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="md:col-span-2 py-4 bg-red-600 hover:bg-black text-white rounded-2xl font-bold shadow-xl shadow-red-200 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Registrando...' : 'Confirmar Gasto'}
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6">
          <h3 className="font-syne font-bold mb-6 flex items-center gap-2">
            <History className="w-4 h-4 text-muted-foreground" />
            Egresos del Día
          </h3>
          <div className="space-y-4">
            {expenses.length === 0 ? (
              <p className="text-center py-10 text-xs text-muted-foreground uppercase font-bold tracking-widest">Sin registros hoy</p>
            ) : (
              expenses.map((exp) => (
                <div key={exp.id} className="p-4 bg-dsn-bg rounded-xl border border-black/5">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold leading-tight max-w-[150px]">{exp.descripcion}</span>
                    <span className="text-sm font-bold text-red-600">{formatCurrency(exp.monto)}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{exp.proveedor || 'Sin proveedor'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
