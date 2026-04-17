'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { 
  ProductCatalog, 
  PaymentMethod 
} from '@/types/database';
import { formatCurrency, getTodayStr, cn } from '@/lib/utils';
import { 
  Plus, 
  Trash2, 
  Save, 
  ShoppingBag,
  CreditCard,
  X,
  Search
} from 'lucide-react';

interface ProductCartItem {
  id: string;
  product: ProductCatalog;
  quantity: number;
  price: number;
  discount: number;
  total: number;
  paid: number;
}

export default function ProductRegistrationPage() {
  const [products, setProducts] = useState<ProductCatalog[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [date, setDate] = useState(getTodayStr());
  const [cart, setCart] = useState<ProductCartItem[]>([]);
  
  const [currentProduct, setCurrentProduct] = useState<ProductCatalog | null>(null);
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [searchingProduct, setSearchingProduct] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCatalogs();
  }, []);

  async function fetchCatalogs() {
    const [prods, meds] = await Promise.all([
      supabase.from('productos_catalogo').select('*').eq('activo', true).order('nombre'),
      supabase.from('medios_pago').select('*').eq('activo', true).order('nombre'),
    ]);
    if (prods.data) setProducts(prods.data);
    if (meds.data) setPaymentMethods(meds.data);
  }

  const handleAddProduct = () => {
    if (!currentProduct) return;
    const total = (price * quantity) - discount;
    const newItem: ProductCartItem = {
      id: Math.random().toString(36).substr(2, 9),
      product: currentProduct,
      quantity,
      price,
      discount,
      total: Math.max(0, total),
      paid: Math.max(0, total)
    };
    setCart([...cart, newItem]);
    setCurrentProduct(null);
    setPrice(0);
    setQuantity(1);
    setSearchingProduct('');
  };

  const total = cart.reduce((acc, item) => acc + item.total, 0);

  const handleSave = async () => {
    if (!selectedPaymentMethod || cart.length === 0) {
      alert('Seleccione un medio de pago y productos');
      return;
    }

    setLoading(true);
    const dateObj = new Date(date + 'T00:00:00');
    const month = dateObj.toLocaleDateString('es-MX', { month: 'long' }).toUpperCase();
    const year = dateObj.getFullYear();
    const day = dateObj.getDate();

    const rows = cart.map(item => ({
      fecha: date,
      producto_id: item.product.id,
      producto_nombre: item.product.nombre,
      precio: item.price,
      costo: item.product.costo,
      cantidad: item.quantity,
      subtotal: item.price * item.quantity,
      descuento: item.discount,
      total: item.total,
      importe_cobrado: item.paid,
      medio_pago_id: selectedPaymentMethod.id,
      medio_pago_nombre: selectedPaymentMethod.nombre,
      ing_recuperado: item.paid,
      utilidad: item.paid - (item.product.costo * item.quantity),
      dia: day,
      mes: month,
      anio: year
    }));

    const { error } = await supabase.from('registro_productos').insert(rows);

    if (error) {
      alert('Error: ' + error.message);
    } else {
      alert('Venta guardada');
      setCart([]);
      setSelectedPaymentMethod(null);
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-surface rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-syne font-bold text-lg mb-6 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-accent" />
            Nueva Venta de Productos
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Fecha</label>
              <input 
                type="date"
                className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none focus:border-accent"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Medio de Pago</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <select 
                  className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none appearance-none focus:border-accent"
                  value={selectedPaymentMethod?.id || ''}
                  onChange={(e) => setSelectedPaymentMethod(paymentMethods.find(m => m.id === Number(e.target.value)) || null)}
                >
                  <option value="">— Seleccionar —</option>
                  {paymentMethods.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1 block">Seleccionar Producto</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input 
                type="text"
                placeholder="Buscar por nombre..."
                className="w-full pl-10 pr-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm font-medium outline-none focus:border-accent"
                value={searchingProduct}
                onChange={(e) => {
                  setSearchingProduct(e.target.value);
                  if (currentProduct) setCurrentProduct(null);
                }}
              />
              {searchingProduct && !currentProduct && (
                 <div className="absolute top-full left-0 right-0 bg-white border border-black/5 shadow-xl rounded-xl mt-2 z-10 max-h-40 overflow-y-auto">
                    {products.filter(p => p.nombre.toLowerCase().includes(searchingProduct.toLowerCase())).map(p => (
                      <div key={p.id} className="p-3 hover:bg-accent/5 cursor-pointer text-sm font-medium border-b border-black/5" 
                        onClick={() => {
                          setCurrentProduct(p);
                          setPrice(p.price);
                          setSearchingProduct(p.nombre);
                        }}>
                        {p.nombre} — {formatCurrency(p.price)}
                      </div>
                    ))}
                 </div>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground px-1 mb-1.5 block">Precio</label>
                <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none" />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-muted-foreground px-1 mb-1.5 block">Cantidad</label>
                <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full px-4 py-3 bg-dsn-bg border border-black/5 rounded-xl text-sm outline-none" />
              </div>
            </div>

            <button 
              onClick={handleAddProduct}
              className="w-full py-4 bg-accent/5 hover:bg-accent hover:text-white text-accent rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-accent/10"
            >
              <Plus className="w-4 h-4" />
              Agregar a la lista
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="bg-surface rounded-2xl border border-black/5 shadow-lg p-6 sticky top-24">
          <h3 className="font-syne font-bold mb-6 flex justify-between">
            <span>Carrito</span>
            <span className="text-accent">{cart.length}</span>
          </h3>

          <div className="space-y-3 mb-6">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center bg-dsn-bg p-3 rounded-xl">
                <div className="text-xs font-bold leading-tight">
                  {item.product.nombre}
                  <div className="text-[10px] text-muted-foreground font-medium">{item.quantity} x {formatCurrency(item.price)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold">{formatCurrency(item.total)}</span>
                  <button onClick={() => setCart(cart.filter(c => c.id !== item.id))} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-black/5 mb-8">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase font-bold text-muted-foreground">Total Venta</span>
              <span className="text-2xl font-bold font-syne text-accent">{formatCurrency(total)}</span>
            </div>
          </div>

          <button 
            onClick={handleSave} 
            disabled={loading || cart.length === 0}
            className="w-full py-4 bg-black text-white rounded-2xl font-bold shadow-xl transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Finalizar Venta'}
          </button>
        </div>
      </div>
    </div>
  );
}
