import { 
  DollarSign, 
  TrendingUp, 
  Activity, 
  PieChart,
  Users,
  Calendar
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  // Mock data for initial view
  const stats = [
    { name: 'Total Cobrado', value: 125400, sub: 'Abril 2024', icon: DollarSign, color: 'text-accent', bg: 'bg-accent/10' },
    { name: 'Utilidad Neta', value: 75240, sub: 'Margen 60%', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Servicios', value: 42, sub: 'Abril 2024', icon: Activity, iconColor: 'text-orange-600', bg: 'bg-orange-50' },
    { name: 'Nuevos Pacientes', value: 12, sub: 'Este mes', icon: Users, iconColor: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-surface p-6 rounded-rl border border-black/5 flex flex-col items-start gap-4 shadow-sm hover:shadow-md transition-all group">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color || stat.iconColor} transition-transform group-hover:scale-110`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">{stat.name}</p>
              <h2 className="font-syne text-2xl font-bold mt-1">
                {typeof stat.value === 'number' && stat.name.includes('Cobrado') || stat.name.includes('Utilidad') 
                  ? formatCurrency(stat.value) 
                  : stat.value}
              </h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Placeholder */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-rl border border-black/5 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-syne font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent" />
              Resumen Anual
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-accent/10 text-accent rounded-full">Tiempo Real</span>
          </div>
          <div className="h-[250px] flex items-end justify-between gap-2 px-2">
            {/* Simple CSS-based bar chart for "first look" */}
            {[40, 70, 45, 90, 65, 80, 55, 75, 85, 40, 60, 95].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-accent/10 rounded-t-md relative overflow-hidden flex items-end h-full">
                  <div 
                    className="w-full bg-accent rounded-t-md transition-all duration-1000 group-hover:bg-black" 
                    style={{ height: `${h}%` }}
                  ></div>
                </div>
                <span className="text-[9px] font-bold text-muted uppercase">
                  {['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Side Cards */}
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-rl border border-black/5 shadow-sm">
            <h3 className="font-syne font-bold mb-4 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-accent" />
              Medios de Cobro
            </h3>
            <div className="space-y-4">
              {[
                { n: 'Efectivo', v: 65, color: 'bg-accent' },
                { n: 'Tarjeta', v: 25, color: 'bg-orange-500' },
                { n: 'Transferencia', v: 10, color: 'bg-purple-500' },
              ].map((item) => (
                <div key={item.n} className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-muted-foreground">{item.n}</span>
                    <span>{item.v}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-dsn-bg rounded-full overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${item.v}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-black text-white p-6 rounded-rl shadow-xl relative overflow-hidden group">
             <div className="absolute -right-4 -top-4 w-24 h-24 bg-accent/20 rounded-full blur-2xl group-hover:bg-accent/40 transition-all"></div>
             <h3 className="font-syne font-bold mb-1 relative z-10">Corte del Día</h3>
             <p className="text-[11px] text-accent font-bold uppercase tracking-wider mb-6 relative z-10">Pendiente de cierre</p>
             <div className="flex items-center justify-between relative z-10">
               <span className="text-3xl font-syne font-bold">{formatCurrency(12450)}</span>
               <button className="px-4 py-2 bg-accent hover:bg-white hover:text-black rounded-lg text-[11px] font-bold transition-all">
                 Ver Detalle
               </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
