import React, { useState } from 'react';
import { Appointment } from '../types';
import { 
  Calendar, Clock, Check, X, MessageSquare, Video, 
  MapPin, HelpCircle, DollarSign, Search, CalendarDays,
  ChevronDown, MessageCircle, AlertCircle, Sparkles
} from 'lucide-react';

interface AppointmentSectionProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, newStatus: 'confirmed' | 'declined' | 'pending') => void;
  onOpenCreateAppointment: () => void;
}

export default function AppointmentSection({ appointments, onUpdateStatus, onOpenCreateAppointment }: AppointmentSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'declined'>('all');
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [customMsgTemplate, setCustomMsgTemplate] = useState<string>('');

  const filteredAppts = appointments.filter(appt => {
    const matchesSearch = 
      (appt.patient_name && appt.patient_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (appt.service_name && appt.service_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (appt.patient_phone && appt.patient_phone.includes(searchTerm));

    const matchesStatus = statusFilter === 'all' || appt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Pre-compiled messages based on state
  const getWhatsAppTemplate = (appt: Appointment, customStatus?: string) => {
    const statusToCheck = customStatus || appt.status;
    const name = appt.patient_name || 'Paciente';
    const date = formatDate(appt.date);
    const time = appt.time || '00:00';
    const service = appt.service_name || 'Consulta';
    const type = appt.type === 'online' ? 'Online (Teleconsulta)' : 'Presencial';

    if (statusToCheck === 'confirmed') {
      let msg = `Olá, ${name}! Tudo bem?\n\nConfirmamos o seu agendamento de *${service}* (${type}) para o dia *${date}* às *${time}*.\n\n`;
      if (appt.type === 'online' && appt.video_link) {
        msg += `Aqui está o link para nossa sala de atendimento online:\n${appt.video_link}\n\n`;
      }
      msg += `Te aguardamos! Qualquer dúvida estou à disposição.`;
      return msg;
    } else if (statusToCheck === 'declined') {
      return `Olá, ${name}! Tudo bem?\n\nInfelizmente não conseguimos confirmar o seu agendamento de *${service}* para o dia *${date}* às *${time}* devido a conflitos de agenda.\n\nGostaria de propor algum outro dia ou horário alternativo? Qual seria melhor para você?`;
    } else {
      // Pending
      return `Olá, ${name}! Tudo bem?\n\nRecebemos o seu pedido de agendamento de *${service}* para o dia *${date}* às *${time}*.\n\nEstou entrando em contato para confirmar sua disponibilidade para este horário e darmos andamento ao agendamento!`;
    }
  };

  const handleOpenWhatsApp = (appt: Appointment, customStatus?: string) => {
    const phone = appt.patient_phone || '';
    const cleanPhone = phone.replace(/\D/g, '');
    const text = customMsgTemplate || getWhatsAppTemplate(appt, customStatus);
    
    // Check if phone starts with 55 (Brazil)
    const formattedPhone = cleanPhone.length <= 11 ? `55${cleanPhone}` : cleanPhone;
    
    window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleStatusChangeWithMsg = (id: string, status: 'confirmed' | 'declined', appt: Appointment) => {
    onUpdateStatus(id, status);
    // Auto-update message state for the custom preview
    setCustomMsgTemplate(getWhatsAppTemplate(appt, status));
  };

  return (
    <div className="space-y-3">
      {/* Search, Filter & Quick Action Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-2.5 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:max-w-2xl">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar agendamentos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>
          
          <div className="flex gap-1 w-full sm:w-auto shrink-0">
            {(['all', 'pending', 'confirmed', 'declined'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`flex-1 sm:flex-initial px-2.5 py-1 text-[11px] font-bold rounded-lg transition border capitalize ${
                  statusFilter === filter
                    ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-400'
                }`}
              >
                {filter === 'all' ? 'Todos' : filter === 'pending' ? 'Pendentes' : filter === 'confirmed' ? 'Confirmados' : 'Recusados'}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onOpenCreateAppointment}
          className="w-full lg:w-auto px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg shadow transition flex items-center justify-center gap-1 shrink-0"
        >
          <CalendarDays className="w-3.5 h-3.5" /> Agendar Horário
        </button>
      </div>

      {/* Main List Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left/Middle Column: List of Appointments */}
        <div className="lg:col-span-2 space-y-2">
          {filteredAppts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center">
              <CalendarDays className="w-10 h-10 text-slate-300 dark:text-slate-750 mb-2" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Nenhum agendamento encontrado</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Experimente alterar os filtros ou cadastrar um agendamento de teste.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {filteredAppts.map((appt) => (
                <div
                  key={appt.id}
                  id={`appointment-${appt.id}`}
                  className={`bg-white dark:bg-slate-900 p-3 rounded-lg border transition duration-150 relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-sm ${
                    selectedAppt?.id === appt.id
                      ? 'border-emerald-500 ring-1 ring-emerald-500/10'
                      : 'border-slate-200 dark:border-slate-800/80'
                  }`}
                  onClick={() => {
                    setSelectedAppt(appt);
                    setCustomMsgTemplate(getWhatsAppTemplate(appt));
                  }}
                >
                  {/* Appointment Details */}
                  <div className="space-y-1.5 cursor-pointer flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[8px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                        appt.status === 'confirmed'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-400'
                          : appt.status === 'declined'
                          ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400'
                          : 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/50 dark:text-amber-400'
                      }`}>
                        {appt.status === 'confirmed' ? 'Confirmado' : appt.status === 'declined' ? 'Recusado' : 'Pendente'}
                      </span>
                      
                      <span className="text-[8px] font-bold text-slate-400 flex items-center gap-1 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60 px-1.5 py-0.2 rounded">
                        {appt.type === 'online' ? (
                          <>
                            <Video className="w-2.5 h-2.5 text-indigo-500" /> Online
                          </>
                        ) : (
                          <>
                            <MapPin className="w-2.5 h-2.5 text-teal-500" /> Presencial
                          </>
                        )}
                      </span>

                      {appt.paid && (
                        <span className="text-[8px] font-bold bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 px-1.5 py-0.2 rounded border border-green-200 dark:border-green-900/40">
                          Pago
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {appt.patient_name || 'Paciente Sem Nome'}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium flex items-center gap-1">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold truncate">{appt.service_name}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(appt.price)}</span>
                      </p>
                    </div>

                    {/* Date/Time indicators */}
                    <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 dark:text-slate-500 pt-0.5">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{formatDate(appt.date)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{appt.time}h</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex sm:flex-col items-stretch gap-1.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                    {appt.status === 'pending' && (
                      <div className="flex gap-1.5 w-full">
                        <button
                          onClick={() => handleStatusChangeWithMsg(appt.id, 'confirmed', appt)}
                          className="flex-1 py-1 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded shadow transition flex items-center justify-center gap-0.5"
                        >
                          <Check className="w-3 h-3" /> Aceitar
                        </button>
                        <button
                          onClick={() => handleStatusChangeWithMsg(appt.id, 'declined', appt)}
                          className="flex-1 py-1 px-2 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 text-[10px] font-bold rounded transition border border-rose-200/50 dark:border-rose-900/30 flex items-center justify-center gap-0.5"
                        >
                          <X className="w-3 h-3" /> Recusar
                        </button>
                      </div>
                    )}

                    {appt.status !== 'pending' && (
                      <button
                        onClick={() => onUpdateStatus(appt.id, 'pending')}
                        className="py-0.5 px-1.5 text-[9px] font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-150 dark:hover:bg-slate-800 rounded transition text-center sm:self-end"
                      >
                        Pendente
                      </button>
                    )}

                    {appt.patient_phone && (
                      <button
                        onClick={() => {
                          setSelectedAppt(appt);
                          const defaultMsg = getWhatsAppTemplate(appt);
                          setCustomMsgTemplate(defaultMsg);
                          handleOpenWhatsApp(appt);
                        }}
                        className="w-full py-1 px-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 text-[10px] font-bold rounded transition border border-emerald-200/50 dark:border-emerald-900/30 flex items-center justify-center gap-1"
                      >
                        <MessageSquare className="w-3 h-3 fill-current" /> WhatsApp
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Dynamic WhatsApp Assistant & Detail Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-sm sticky top-6 space-y-3">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-md shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">Assistente de WhatsApp</h3>
                <p className="text-[9px] text-slate-400 dark:text-slate-500">Mande mensagens rápidas de confirmação</p>
              </div>
            </div>

            {selectedAppt ? (
              <div className="space-y-3">
                {/* Selected Details summary */}
                <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-md border border-slate-100 dark:border-slate-900 space-y-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {selectedAppt.patient_name}
                  </p>
                  <div className="text-[10px] text-slate-500 dark:text-slate-450 flex justify-between">
                    <span className="truncate max-w-[120px]">{selectedAppt.service_name}</span>
                    <span className="font-bold shrink-0 text-slate-700 dark:text-slate-300">
                      {formatDate(selectedAppt.date)} - {selectedAppt.time}h
                    </span>
                  </div>
                </div>

                {/* Message Customizer */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Editar Mensagem:
                  </label>
                  <textarea
                    rows={5}
                    value={customMsgTemplate}
                    onChange={(e) => setCustomMsgTemplate(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none font-sans leading-normal"
                  />
                </div>

                {/* Fast Action Buttons */}
                <div className="space-y-1.5 pt-1 shrink-0">
                  <button
                    onClick={() => handleOpenWhatsApp(selectedAppt)}
                    className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg shadow transition flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    Mandar p/ WhatsApp
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        setCustomMsgTemplate(getWhatsAppTemplate(selectedAppt, 'confirmed'));
                      }}
                      className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-md transition border border-slate-200/40 dark:border-slate-800/20"
                    >
                      Tom: Confirmado
                    </button>
                    <button
                      onClick={() => {
                        setCustomMsgTemplate(getWhatsAppTemplate(selectedAppt, 'declined'));
                      }}
                      className="py-1 px-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-md transition border border-slate-200/40 dark:border-slate-800/20"
                    >
                      Tom: Recusado
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-slate-400 dark:text-slate-500 space-y-1.5">
                <AlertCircle className="w-6 h-6 mx-auto text-slate-300 dark:text-slate-750" />
                <p className="text-[10px] leading-relaxed">Selecione um agendamento na lista para visualizar detalhes ou enviar uma mensagem de confirmação.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
