import React, { useState } from 'react';
import { X, Calendar, Video, MapPin, DollarSign } from 'lucide-react';
import { Appointment } from '../types';

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (appt: Omit<Appointment, 'id' | 'created_at'>) => void;
}

export default function CreateAppointmentModal({ isOpen, onClose, onSubmit }: CreateAppointmentModalProps) {
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('14:00');
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'declined'>('pending');
  const [type, setType] = useState<'presencial' | 'online'>('presencial');
  const [price, setPrice] = useState('150');
  const [paid, setPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [videoLink, setVideoLink] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim() || !serviceName.trim()) return;

    onSubmit({
      patient_name: patientName.trim(),
      patient_phone: patientPhone.trim(),
      service_name: serviceName.trim(),
      date,
      time,
      status,
      type,
      price: Number(price) || 0,
      paid,
      payment_method: paymentMethod,
      video_link: type === 'online' ? videoLink.trim() || undefined : undefined,
      notes: notes.trim() || undefined,
    });

    // Reset fields
    setPatientName('');
    setPatientPhone('');
    setServiceName('');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('14:00');
    setStatus('pending');
    setType('presencial');
    setPrice('150');
    setPaid(false);
    setPaymentMethod('Pix');
    setVideoLink('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-100">
      <div 
        id="create-appointment-modal"
        className="bg-white dark:bg-slate-900 rounded-lg shadow-2xl max-w-lg w-full max-h-[92vh] border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-150 flex flex-col"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Agendar Nova Consulta</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Registre uma consulta no portal</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-655 dark:hover:text-slate-250 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto flex-1 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Nome do Paciente *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Gabriela Vasconcelos"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Telefone/WhatsApp do Paciente *
              </label>
              <input
                type="tel"
                required
                placeholder="Ex: 11988887777"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Serviço / Procedimento *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Avaliação Inicial ou Fisioterapia"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Data do Atendimento
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Hora do Atendimento
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Formato do Atendimento
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setType('presencial')}
                  className={`py-1.5 px-2.5 text-xs font-bold rounded-lg border flex items-center justify-center gap-1 transition ${
                    type === 'presencial'
                      ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900'
                      : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  <MapPin className="w-3 h-3" /> Presencial
                </button>
                <button
                  type="button"
                  onClick={() => setType('online')}
                  className={`py-1.5 px-2.5 text-xs font-bold rounded-lg border flex items-center justify-center gap-1 transition ${
                    type === 'online'
                      ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-900'
                      : 'bg-white border-slate-200 text-slate-655 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  <Video className="w-3 h-3" /> Online
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Status Inicial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              >
                <option value="pending">Solicitação Pendente</option>
                <option value="confirmed">Confirmado / Aprovado</option>
                <option value="declined">Recusado</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Preço Cobrado (R$)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Método de Pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              >
                <option value="Pix">Pix</option>
                <option value="Cartão de Crédito">Cartão de Crédito</option>
                <option value="Cartão de Débito">Cartão de Débito</option>
                <option value="Dinheiro">Dinheiro / Espécie</option>
                <option value="Convênio">Convênio Médico</option>
              </select>
            </div>

            {type === 'online' && (
              <div className="col-span-1 sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Link da Sala de Video (Telemedicina)
                </label>
                <input
                  type="url"
                  placeholder="Ex: https://meet.google.com/xyz"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition font-mono text-xs"
                />
              </div>
            )}

            <div className="col-span-1 sm:col-span-2 flex items-center gap-2 py-0.5">
              <input
                id="paid"
                type="checkbox"
                checked={paid}
                onChange={(e) => setPaid(e.target.checked)}
                className="w-3.5 h-3.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
              />
              <label htmlFor="paid" className="text-[11px] font-bold text-slate-655 dark:text-slate-450 select-none cursor-pointer">
                Atendimento Pago com Sucesso
              </label>
            </div>

            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Notas Clínicas / Observações Gerais
              </label>
              <textarea
                placeholder="Observações do agendamento..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow transition"
            >
              Salvar Agendamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
