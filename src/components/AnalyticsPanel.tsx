import { Lead, Appointment } from '../types';
import { Users, DollarSign, CheckCircle2, AlertCircle, Award } from 'lucide-react';

interface AnalyticsPanelProps {
  leads: Lead[];
  appointments: Appointment[];
}

export default function AnalyticsPanel({ leads, appointments }: AnalyticsPanelProps) {
  // Leads stats
  const totalLeads = leads.length;
  const closedWonLeads = leads.filter(l => l.stage === 'fechado');
  const conversionRate = totalLeads > 0 ? Math.round((closedWonLeads.length / totalLeads) * 100) : 0;
  
  const potentialRevenue = leads
    .filter(l => ['novo', 'contato', 'proposta'].includes(l.stage))
    .reduce((sum, l) => sum + (Number(l.value) || 0), 0);

  // Appointments stats
  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed');
  
  const totalAppointmentRevenue = appointments
    .filter(a => a.status === 'confirmed')
    .reduce((sum, a) => sum + (Number(a.price) || 0), 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const statCards = [
    {
      id: 'stat-leads',
      title: 'Total de Leads',
      value: totalLeads,
      description: `${leads.filter(l => l.stage === 'novo').length} novos nesta semana`,
      icon: Users,
      colorClass: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/50',
    },
    {
      id: 'stat-pipeline',
      title: 'Funil de Vendas (Aberto)',
      value: formatCurrency(potentialRevenue),
      description: 'Valor de leads em negociação',
      icon: DollarSign,
      colorClass: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50',
    },
    {
      id: 'stat-conversion',
      title: 'Taxa de Conversão',
      value: `${conversionRate}%`,
      description: `${closedWonLeads.length} leads fechados com sucesso`,
      icon: Award,
      colorClass: 'bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 border-violet-100 dark:border-violet-900/50',
    },
    {
      id: 'stat-pending-appts',
      title: 'Consultas Pendentes',
      value: pendingAppointments.length,
      description: 'Aguardando sua resposta',
      icon: AlertCircle,
      colorClass: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/50',
    },
    {
      id: 'stat-confirmed-rev',
      title: 'Receita Confirmada',
      value: formatCurrency(totalAppointmentRevenue),
      description: `${confirmedAppointments.length} consultas aprovadas`,
      icon: CheckCircle2,
      colorClass: 'bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border-teal-100 dark:border-teal-900/50',
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div 
            key={card.id}
            id={card.id}
            className={`p-3 rounded-lg border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/65 shadow-sm transition hover:border-slate-300 dark:hover:border-slate-700 flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">{card.title}</span>
              <div className={`p-1 rounded-md border shrink-0 ${card.colorClass}`}>
                <Icon className="w-3 h-3" />
              </div>
            </div>
            
            <div className="mt-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-sans tracking-tight">
                {card.value}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
