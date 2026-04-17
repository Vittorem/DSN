'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { 
  Patient, 
  ServiceCatalog, 
  Doctor, 
  PaymentMethod 
} from '@/types/database';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  Search, 
  Plus, 
  Trash2, 
  Save, 
  User, 
  Stethoscope,
  CreditCard,
  X
} from 'lucide-react';

interface CartItem {
  id: string; // temp id
  service: ServiceCatalog;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  paid: number;
}

export default function ServiceRegistrationPage() {
  // Catalogs
  const [patients, setPatients] = useState<Patient[]>([]);
  const [services, setServices] = useState<ServiceCatalog[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  // Selection
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [date, setDate] = useState(getTodayStr());
  
  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Form for single service
  const [currentService, setCurrentService] = useState<ServiceCatalog | null>(null);
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [paid, setPaid] = useState(0);

  // States
  const [loading, setLoading] = useState(false);
  const [searchingPatient, setSearchingPatient] = useState('');
  const [searchingService, setSearchingService] = useState('');

  useEffect(() => {
    fetchCatalogs();
  }, []);

  async function fetchCatalogs() {
    const [pts, srvs, docs, meds] = await Promise.all([
      supabase.from('pacientes').select('*').order('nombre_completo'),
      supabase.from('servicios_catalogo').select('*').eq('activo', true).order('nombre'),
      supabase.from('doctores').select('*').eq('activo', true).order('nombre'),
      supabase.from('medios_pago').select('*').eq('activo', true).order('nombre'),
    ]);
    if (pts.data) setPatients(pts.data);
    if (srvs.data) setServices(srvs.data);
    if (docs.data) setDoctors(docs.data);
    if (meds.data) setPaymentMethods(meds.data);
  }

  const handleAddService = () => {
    if (!currentService) return;
    const total = (price * quantity) - discount;
    const newItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      service: currentService,
      quantity,
      price,
      discount,
      total: Math.max(0, total),
      paid: paid || Math.max(0, total)
    };
    setCart([...cart, newItem]);
    
    // Reset form
    setCurrentService(null);
    setPrice(0);
    setQuantity(1);
    setDiscount(0);
    setPaid(0);
    setSearchingService('');
  };

  const totalDevengado = cart.reduce((acc, item) => acc + item.total, 0);
  const totalCobrado = cart.reduce((acc, item) => acc + item.paid, 0);

  const handleSave = async () => {
    if (!selectedPatient || !selectedDoctor || !selectedPaymentMethod || cart.length === 0) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    setLoading(true);
    const dateObj = new Date(date + 'T00:00:00');
    const month = dateObj.toLocaleDateString('es-MX', { month: 'long' }).toUpperCase();
    const year = dateObj.getFullYear();
    const day = dateObj.getDate();

    const rows = cart.map(item => ({
      fecha: date,
      hora: new Date().toLocaleTimeString('es-MX', { hour12: false }),
      paciente_id: selectedPatient.id,
      paciente_nombre: selectedPatient.nombre_completo,
      servicio_id: item.service.id,
      servicio_nombre: item.service.nombre,
      doctor_id: selectedDoctor.id,
      doctor_nombre: selectedDoctor.nombre,
      precio: item.price,
      cantidad: item.quantity,
      subtotal: item.price * item.quantity,
      descuento: item.discount,
      total: item.total,
      importe_cobrado: item.paid,
      medio_pago_id: selectedPaymentMethod.id,
      medio_pago_nombre: selectedPaymentMethod.nombre,
      pct_recuperacion: selectedDoctor.pct_recuperacion,
      ing_recuperado: item.paid * selectedDoctor.pct_recuperacion,
      costo: 0,
      utilidad: item.paid * selectedDoctor.pct_recuperacion,
      dia: day,
      mes: month,
      anio: year
    }));

    const { error } = await supabase.from('registro_servicios').insert(rows);

    if (error) {
      alert('Error al guardar: ' + error.message);
    } else {
      alert('Registro guardado correctamente');
      setCart([]);
      setSelectedPatient(null);
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20 lg:pb-8">
      {/* Left Column: Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6 overflow-hidden">
          <h2 className="font-syne font-bold text-lg mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-accent" />
            Nuevo Registro de Servicio
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Selection */}
            <div className="space-y-2 group">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-2 block">Paciente</label>
              {selectedPatient ? (
                <div className="flex items-center justify-between p-3 bg-accent/5 border border-accent/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-accent" />
                    <span className="text-sm font-bold text-dsn-text">{selectedPatient.nombre_completo}</span>
                  </div>
                  <button onClick={() => setSelectedPatient(null)}><X className="w-4 h-4 text-muted hover:text-red-500" /></button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input 
                    type="text"
                    placeholder="Buscar paciente..."
                    className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                    value={searchingPatient}
                    onChange={(e) => setSearchingPatient(e.target.value)}
                  />
                  {searchingPatient && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-black/5 shadow-xl rounded-xl mt-2 z-10 max-h-60 overflow-y-auto">
                      {patients.filter(p => p.nombre_completo.toLowerCase().includes(searchingPatient.toLowerCase())).map(p => (
                        <div key={p.id} className="p-3 hover:bg-accent/5 cursor-pointer text-sm font-medium border-b border-black/5 last:border-0" onClick={() => setSelectedPatient(p)}>
                          {p.nombre_completo}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Doctor Selection */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-2 block">Doctor / Canal</label>
              <div className="relative">
                <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <select 
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none appearance-none focus:border-accent"
                  value={selectedDoctor?.id || ''}
                  onChange={(e) => {
                    const doc = doctors.find(d => d.id === Number(e.target.value));
                    setSelectedDoctor(doc || null);
                  }}
                >
                  <option value="">— Seleccionar Doctor —</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.nombre} ({Math.round(d.pct_recuperacion * 100)}%)</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Selection */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-2 block">Fecha</label>
              <input 
                type="date"
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            
            {/* Payment Method */}
             <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 mb-2 block">Medio de Cobro</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <select 
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none appearance-none focus:border-accent"
                  value={selectedPaymentMethod?.id || ''}
                  onChange={(e) => {
                    const med = paymentMethods.find(m => m.id === Number(e.target.value));
                    setSelectedPaymentMethod(med || null);
                  }}
                >
                  <option value="">— Seleccionar Medio —</option>
                  {paymentMethods.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="my-8 h-[1px] bg-black/5"></div>

          {/* Service Add Area */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Agregar Servicios</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 relative">
                <input 
                  type="text"
                  placeholder="Buscar servicio..."
                  className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                  value={currentService ? currentService.nombre : searchingService}
                  onChange={(e) => {
                    setSearchingService(e.target.value);
                    if (currentService) setCurrentService(null);
                  }}
                />
                {searchingService && !currentService && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-black/5 shadow-xl rounded-xl mt-2 z-10 max-h-40 overflow-y-auto">
                    {services.filter(s => s.nombre.toLowerCase().includes(searchingService.toLowerCase())).map(s => (
                      <div key={s.id} className="p-3 hover:bg-accent/5 cursor-pointer text-sm font-medium border-b border-black/5 last:border-0" 
                        onClick={() => {
                          setCurrentService(s);
                          setPrice(s.precio);
                          setSearchingService(s.nombre);
                        }}>
                        {s.nombre} — {formatCurrency(s.precio)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1 block mb-1.5">Precio</label>
                <input 
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1 block mb-1.5">Cantidad</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <button 
                onClick={handleAddService}
                disabled={!currentService}
                className="md:col-span-2 py-3 bg-accent/5 hover:bg-accent text-accent hover:text-white border border-accent/20 rounded-xl font-bold transition-all disabled:opacity-20 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Cart Summary */}
      <div className="space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-lg p-6 sticky top-24">
          <h3 className="font-syne font-bold mb-6 text-accent uppercase tracking-tighter italic">Resumen del Registro</h3>
          
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mb-6">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-xs uppercase font-bold tracking-widest mt-2">Carrito vacío</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-dsn-bg rounded-xl group relative">
                  <div>
                    <h4 className="text-xs font-bold text-dsn-text">{item.service.nombre}</h4>
                    <p className="text-[10px] text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-bold text-accent">{formatCurrency(item.total)}</span>
                    <button 
                      onClick={() => setCart(cart.filter(c => c.id !== item.id))}
                      className="p-1.5 text-red-500 bg-red-50 rounded-lg hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 pt-6 border-t border-black/5">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-muted-foreground uppercase">Total Devengado</span>
              <span className="text-lg font-syne font-bold">{formatCurrency(totalDevengado)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-accent uppercase italic underline underline-offset-4 decoration-accent/30 decoration-2">Total Cobrado</span>
              <span className="text-2xl font-syne font-bold text-accent">{formatCurrency(totalCobrado)}</span>
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading || cart.length === 0}
            className="w-full mt-8 py-4 bg-accent text-white rounded-2xl font-bold shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Guardando...' : 'Finalizar Registro'}
          </button>
        </div>
      </div>
    </div>
  );
}
