export interface Patient {
  id: number;
  nombre_completo: string;
  fecha_nacimiento: string | null;
  telefono: string | null;
  email: string | null;
  como_conocio: string | null;
  comentarios_internos: string | null;
  saldo_deudor: number;
  created_at?: string;
}

export interface ServiceCatalog {
  id: number;
  codigo: string | null;
  nombre: string;
  precio: number;
  costo: number;
  activo: boolean;
}

export interface ProductCatalog {
  id: number;
  nombre: string;
  precio: number;
  costo: number;
  activo: boolean;
}

export interface Doctor {
  id: number;
  nombre: string;
  pct_recuperacion: number;
  activo: boolean;
}

export interface Technician {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface PaymentMethod {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface ServiceRegistration {
  id: number;
  fecha: string;
  hora: string;
  paciente_id: number | null;
  paciente_nombre: string;
  servicio_id: number | null;
  servicio_nombre: string;
  doctor_id: number;
  doctor_nombre: string;
  precio: number;
  cantidad: number;
  subtotal: number;
  descuento: number;
  total: number;
  importe_cobrado: number;
  medio_pago_id: number;
  medio_pago_nombre: string;
  pct_recuperacion: number;
  ing_recuperado: number;
  costo: number;
  utilidad: number;
  dia: number;
  mes: string;
  anio: number;
}
