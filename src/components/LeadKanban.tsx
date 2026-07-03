import React, { useState } from 'react';
import { Lead } from '../types';
import { 
  Plus, Calendar, Mail, Phone, MessageSquare, 
  ArrowRight, Tag, HelpCircle, FileText, Trash2, 
  Search, ArrowLeftRight, ChevronRight, CheckCircle, XCircle 
} from 'lucide-react';

interface LeadKanbanProps {
  leads: Lead[];
  onUpdateLeadStage: (id: string, newStage: string) => void;
  onDeleteLead: (id: string) => void;
  onOpenCreateLead: () => void;
}

const STAGES = [
  { id: 'novo', title: 'Novos Leads', color: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400' },
  { id: 'contato', title: 'Em Contato', color: 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400' },
  { id: 'proposta', title: 'Proposta Enviada', color: 'border-violet-500 bg-violet-50/50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-400' },
  { id: 'fechado', title: 'Fechado (Ganho)', color: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400' },
  { id: 'perdido', title: 'Perdido', color: 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400' },
];

export default function LeadKanban({ leads, onUpdateLeadStage, onDeleteLead, onOpenCreateLead }: LeadKanbanProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (lead.service_interested && lead.service_interested.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (lead.phone && lead.phone.includes(searchTerm))
  );

  const getLeadsByStage = (stageId: string) => {
    return filteredLeads.filter(lead => lead.stage === stageId);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const getWhatsAppLink = (phone: string, name: string, service?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const serviceMsg = service ? ` sobre o serviço de ${service}` : '';
    const message = `Olá ${name}! Sou da clínica e vi que você tem interesse${serviceMsg}. Como posso ajudar você hoje?`;
    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  // Helper to safely parse custom questions JSON
  const renderCustomQuestions = (questionsStr?: string) => {
    if (!questionsStr) return null;
    try {
      const parsed = JSON.parse(questionsStr);
      if (typeof parsed === 'object' && parsed !== null) {
        return (
          <div className="space-y-2.5 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Perguntas Customizadas
            </h5>
            <div className="grid grid-cols-1 gap-2 text-xs">
              {Object.entries(parsed).map(([key, val]: [string, any]) => (
                <div key={key} className="border-b border-slate-100 dark:border-slate-800/50 pb-1.5 last:border-0 last:pb-0">
                  <span className="font-medium text-slate-500 dark:text-slate-400 block">{key}</span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">{val}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }
    } catch (e) {
      // If it's not a valid JSON, just show it as raw text
      return (
        <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Perguntas Customizadas</h5>
          <p className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap">{questionsStr}</p>
        </div>
      );
    }
    return null;
  };

  // Helper to safely parse files
  const renderAttachedFiles = (filesStr?: string) => {
    if (!filesStr) return null;
    try {
      const parsed = JSON.parse(filesStr);
      if (Array.isArray(parsed)) {
        return (
          <div className="space-y-2 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Arquivos Anexados
            </h5>
            <div className="space-y-1.5 text-xs">
              {parsed.map((file: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                  <span className="font-medium text-slate-600 dark:text-slate-300 truncate max-w-[200px]">{file.name || 'Arquivo Anexo'}</span>
                  <a 
                    href={file.url || '#'} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-semibold underline"
                  >
                    Visualizar
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      }
    } catch (e) {
      // Raw string link
      return (
        <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Link de Anexo</h5>
          <a 
            href={filesStr} 
            target="_blank" 
            rel="noreferrer" 
            className="text-emerald-600 dark:text-emerald-400 underline break-all font-semibold"
          >
            {filesStr}
          </a>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-3">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/80 shadow-sm">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
          />
        </div>
        <button
          onClick={onOpenCreateLead}
          className="w-full sm:w-auto px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg shadow transition flex items-center justify-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Novo Lead
        </button>
      </div>

      {/* Kanban Board Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2 overflow-x-auto pb-3">
        {STAGES.map((stage) => {
          const stageLeads = getLeadsByStage(stage.id);
          const totalStageValue = stageLeads.reduce((sum, l) => sum + (Number(l.value) || 0), 0);

          return (
            <div 
              key={stage.id} 
              id={`kanban-stage-${stage.id}`}
              className="flex flex-col bg-slate-100/50 dark:bg-slate-900/25 p-2 rounded-lg border border-slate-200/80 dark:border-slate-800/60 min-w-[220px] max-h-[75vh]"
            >
              {/* Stage Header */}
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70 dark:border-slate-800/80 mb-2 px-1 shrink-0">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    {stage.title}
                    <span className="text-[10px] font-bold px-1.5 py-0.2 bg-slate-200/80 dark:bg-slate-800/80 rounded-full text-slate-600 dark:text-slate-400">
                      {stageLeads.length}
                    </span>
                  </h4>
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold">
                    {formatCurrency(totalStageValue)}
                  </p>
                </div>
              </div>

              {/* Lead Cards List */}
              <div className="space-y-2 overflow-y-auto flex-1 pr-0.5 scrollbar-thin">
                {stageLeads.length === 0 ? (
                  <div className="py-5 text-center border border-dashed border-slate-200 dark:border-slate-800/80 rounded-md bg-white/20 dark:bg-slate-950/10">
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Nenhum lead</p>
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      id={`lead-card-${lead.id}`}
                      className="group bg-white dark:bg-slate-950 p-2.5 rounded-md border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 hover:shadow transition duration-150 cursor-pointer relative"
                      onClick={() => setSelectedLead(lead)}
                    >
                      {/* Name and Value */}
                      <div className="flex justify-between items-start gap-1">
                        <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                          {lead.name}
                        </h5>
                        <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded shrink-0">
                          {formatCurrency(lead.value)}
                        </span>
                      </div>

                      {/* Service of interest */}
                      {lead.service_interested && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 font-medium">
                          {lead.service_interested}
                        </p>
                      )}

                      {/* Info lines */}
                      <div className="mt-2 flex flex-wrap gap-1.5 items-center justify-between border-t border-slate-100 dark:border-slate-900/60 pt-2">
                        {/* Source Tag */}
                        {lead.source ? (
                          <span className="text-[8px] font-bold bg-slate-100 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 px-1 py-0.5 rounded border border-slate-200/50 dark:border-slate-800/40">
                            {lead.source}
                          </span>
                        ) : (
                          <span />
                        )}

                        {/* Direct Contacts Row */}
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          {lead.whatsapp && (
                            <a
                              href={getWhatsAppLink(lead.whatsapp, lead.name, lead.service_interested)}
                              target="_blank"
                              rel="noreferrer"
                              title="Mandar WhatsApp"
                              className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-md transition"
                            >
                              <MessageSquare className="w-3 h-3 fill-current" />
                            </a>
                          )}
                          {lead.email && (
                            <a
                              href={`mailto:${lead.email}`}
                              title="Enviar Email"
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition"
                            >
                              <Mail className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Stage quick mover */}
                      <div 
                        className="mt-2 pt-1.5 border-t border-dashed border-slate-100 dark:border-slate-900/60 flex justify-end gap-1 flex-wrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {STAGES.filter(s => s.id !== lead.stage).map((stg) => (
                          <button
                            key={stg.id}
                            title={`Mover para ${stg.title}`}
                            onClick={() => onUpdateLeadStage(lead.id, stg.id)}
                            className="text-[8px] font-bold text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-1 py-0.5 rounded border border-slate-200/40 dark:border-slate-800/30 transition shrink-0"
                          >
                            {stg.id === 'fechado' ? 'Ganho' : stg.id === 'perdido' ? 'Perdido' : stg.title.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div 
            id="lead-detail-modal"
            className="bg-white dark:bg-slate-900 rounded-lg shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-150"
          >
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 rounded border border-emerald-200 dark:border-emerald-900/40">
                    Lead
                  </span>
                  {selectedLead.source && (
                    <span className="text-[8px] font-bold bg-slate-100 dark:bg-slate-855 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-800/60">
                      Origem: {selectedLead.source}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">
                  {selectedLead.name}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedLead(null)}
                className="p-1 text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <XCircle className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4">
              {/* Basic Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-150 dark:border-slate-900">
                {selectedLead.email && (
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{selectedLead.email}</span>
                  </div>
                )}
                {selectedLead.phone && (
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{selectedLead.phone}</span>
                  </div>
                )}
                {selectedLead.whatsapp && (
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-1 sm:col-span-2 border-t border-slate-100 dark:border-slate-900/60 pt-1.5 mt-1">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0 fill-emerald-500/10" />
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">WhatsApp: {selectedLead.whatsapp}</span>
                    <a
                      href={getWhatsAppLink(selectedLead.whatsapp, selectedLead.name, selectedLead.service_interested)}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                      Mandar msg
                    </a>
                  </div>
                )}
              </div>

              {/* Deal stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 border border-slate-150 dark:border-slate-800 rounded-lg">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Estágio</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 capitalize mt-0.5 block">
                    {STAGES.find(s => s.id === selectedLead.stage)?.title || selectedLead.stage}
                  </span>
                </div>
                <div className="p-2 border border-slate-150 dark:border-slate-800 rounded-lg">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Valor Estimado</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    {formatCurrency(selectedLead.value)}
                  </span>
                </div>
              </div>

              {selectedLead.service_interested && (
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Serviço de Interesse
                  </h4>
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-bold bg-slate-50 dark:bg-slate-950 p-2 border border-slate-100 dark:border-slate-900 rounded-lg">
                    {selectedLead.service_interested}
                  </p>
                </div>
              )}

              {/* Notes */}
              {selectedLead.notes && (
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                    Observações / Notas
                  </h4>
                  <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-150 dark:border-slate-900 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                    {selectedLead.notes}
                  </div>
                </div>
              )}

              {/* Custom Questions */}
              {renderCustomQuestions(selectedLead.custom_questions)}

              {/* Attached Files */}
              {renderAttachedFiles(selectedLead.attached_files)}

              {/* Creation Date */}
              {selectedLead.created_at && (
                <div className="text-[9px] text-slate-400 dark:text-slate-500 flex items-center gap-1 justify-end">
                  <Calendar className="w-2.5 h-2.5" /> Registrado: {new Date(selectedLead.created_at).toLocaleString('pt-BR')}
                </div>
              )}
            </div>

            {/* Modal Footer / Actions */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-2 bg-slate-50 dark:bg-slate-950 rounded-b-lg shrink-0">
              <button
                onClick={() => {
                  if (confirm('Tem certeza que deseja excluir este lead?')) {
                    onDeleteLead(selectedLead.id);
                    setSelectedLead(null);
                  }
                }}
                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-[10px] font-bold rounded-lg transition flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Excluir Lead
              </button>

              <button
                onClick={() => setSelectedLead(null)}
                className="px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
