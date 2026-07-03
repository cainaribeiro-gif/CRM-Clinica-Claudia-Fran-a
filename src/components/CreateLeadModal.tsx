import React, { useState } from 'react';
import { X, Plus, Trash2, HelpCircle } from 'lucide-react';
import { Lead } from '../types';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (lead: Omit<Lead, 'id' | 'created_at'>) => void;
}

export default function CreateLeadModal({ isOpen, onClose, onSubmit }: CreateLeadModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [service, setService] = useState('');
  const [stage, setStage] = useState('novo');
  const [value, setValue] = useState('0');
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  
  // Custom questions key-value list
  const [customQuestions, setCustomQuestions] = useState<{ key: string; val: string }[]>([]);

  if (!isOpen) return null;

  const handleAddQuestion = () => {
    setCustomQuestions([...customQuestions, { key: '', val: '' }]);
  };

  const handleRemoveQuestion = (idx: number) => {
    setCustomQuestions(customQuestions.filter((_, i) => i !== idx));
  };

  const handleQuestionChange = (idx: number, field: 'key' | 'val', value: string) => {
    const updated = [...customQuestions];
    updated[idx][field] = value;
    setCustomQuestions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Compile questions into JSON
    const questionsObj: Record<string, string> = {};
    customQuestions.forEach((q) => {
      if (q.key.trim() && q.val.trim()) {
        questionsObj[q.key.trim()] = q.val.trim();
      }
    });

    onSubmit({
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      whatsapp: whatsapp.trim() || phone.trim() || undefined, // fallback to phone if empty
      service_interested: service.trim() || undefined,
      stage,
      value: Number(value) || 0,
      source: source.trim() || undefined,
      notes: notes.trim() || undefined,
      custom_questions: Object.keys(questionsObj).length > 0 ? JSON.stringify(questionsObj) : undefined,
    });

    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setWhatsapp('');
    setService('');
    setStage('novo');
    setValue('0');
    setSource('');
    setNotes('');
    setCustomQuestions([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-100">
      <div 
        id="create-lead-modal"
        className="bg-white dark:bg-slate-900 rounded-lg shadow-2xl max-w-lg w-full max-h-[92vh] border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-150 flex flex-col"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Adicionar Novo Lead</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Cadastre um novo lead em potencial</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-655 dark:hover:text-slate-250 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto flex-1 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Nome do Lead *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Ana Maria Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                E-mail
              </label>
              <input
                type="email"
                placeholder="Ex: ana@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Telefone de Contato
              </label>
              <input
                type="tel"
                placeholder="Ex: 11988887777"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                WhatsApp (Caso seja diferente)
              </label>
              <input
                type="tel"
                placeholder="Ex: 11988887777"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Serviço de Interesse
              </label>
              <input
                type="text"
                placeholder="Ex: Consulta Dermatológica"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Estágio Inicial
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              >
                <option value="novo">Novo Lead</option>
                <option value="contato">Em Contato</option>
                <option value="proposta">Proposta Enviada</option>
                <option value="fechado">Fechado (Ganho)</option>
                <option value="perdido">Perdido</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Valor do Procedimento (R$)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="0.00"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Origem / Canal (Source)
              </label>
              <input
                type="text"
                placeholder="Ex: Instagram, Google, Indicação"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>

            <div className="col-span-1 sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                Notas / Observações
              </label>
              <textarea
                placeholder="Adicione observações relevantes..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition resize-none"
              />
            </div>

            {/* Custom Questions Key/Values */}
            <div className="col-span-1 sm:col-span-2 space-y-1.5 pt-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <HelpCircle className="w-3 h-3 text-slate-400" /> Perguntas Customizadas
                </span>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="text-[10px] text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Adicionar Pergunta
                </button>
              </div>

              {customQuestions.length === 0 && (
                <p className="text-[10px] text-slate-450 italic">Nenhuma pergunta adicional registrada.</p>
              )}

              {customQuestions.map((q, idx) => (
                <div key={idx} className="flex gap-1.5 items-center bg-slate-50 dark:bg-slate-950 p-1.5 rounded-lg border border-slate-100 dark:border-slate-900 animate-in fade-in duration-75">
                  <input
                    type="text"
                    required
                    placeholder="Pergunta (ex: Alergia?)"
                    value={q.key}
                    onChange={(e) => handleQuestionChange(idx, 'key', e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Resposta (ex: Dipirona)"
                    value={q.val}
                    onChange={(e) => handleQuestionChange(idx, 'val', e.target.value)}
                    className="flex-1 px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(idx)}
                    className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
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
              Salvar Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
