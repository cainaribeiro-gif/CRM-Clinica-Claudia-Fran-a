import React, { useState, useEffect, useCallback } from 'react';
import { 
  Database, CheckCircle2, AlertTriangle, Settings, 
  Sparkles, HelpCircle, Users, CalendarDays, RefreshCw, 
  Moon, Sun, Github, Info, MessageSquare, DatabaseIcon
} from 'lucide-react';

import { Lead, Appointment } from './types';
import { 
  getSupabaseClient, isSupabaseConfigured, 
  MOCK_LEADS, MOCK_APPOINTMENTS, getStoredConfig 
} from './lib/supabase';

import AnalyticsPanel from './components/AnalyticsPanel';
import LeadKanban from './components/LeadKanban';
import AppointmentSection from './components/AppointmentSection';
import SupabaseConfigModal from './components/SupabaseConfigModal';
import CreateLeadModal from './components/CreateLeadModal';
import CreateAppointmentModal from './components/CreateAppointmentModal';

export default function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<'leads' | 'appointments'>('leads');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Data States
  const [leads, setLeads] = useState<Lead[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Modal States
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);
  const [isCreateApptOpen, setIsCreateApptOpen] = useState(false);

  // Apply dark mode theme if configured (Optional, lets keep it toggleable)
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Load leads and appointments from Supabase or fallback to mock
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorNotice(null);

    const client = getSupabaseClient();
    if (client) {
      try {
        // Try fetching leads
        const { data: leadsData, error: leadsErr } = await client
          .from('leads')
          .select('*')
          .order('created_at', { ascending: false });

        if (leadsErr) throw leadsErr;

        // Try fetching appointments
        const { data: apptsData, error: apptsErr } = await client
          .from('appointments')
          .select('*')
          .order('date', { ascending: true });

        if (apptsErr) throw apptsErr;

        setLeads(leadsData || []);
        setAppointments(apptsData || []);
        setIsDbConnected(true);
      } catch (err: any) {
        console.error('Failed to load from Supabase:', err);
        // Fallback to local storage or presets
        setErrorNotice(
          `Falha ao conectar com as tabelas do Supabase: "${err.message}". ` + 
          `Certifique-se de ter rodado o script SQL no console do Supabase. Carregando dados simulados de teste.`
        );
        loadMockData();
        setIsDbConnected(false);
      }
    } else {
      // No config, load mock data
      loadMockData();
      setIsDbConnected(false);
    }
    setIsLoading(false);
  }, []);

  const loadMockData = () => {
    // Check if there are modified mock data in localStorage, else use presets
    const localLeads = localStorage.getItem('mock_leads');
    const localAppts = localStorage.getItem('mock_appointments');

    if (localLeads) {
      setLeads(JSON.parse(localLeads));
    } else {
      setLeads(MOCK_LEADS);
      localStorage.setItem('mock_leads', JSON.stringify(MOCK_LEADS));
    }

    if (localAppts) {
      setAppointments(JSON.parse(localAppts));
    } else {
      setAppointments(MOCK_APPOINTMENTS);
      localStorage.setItem('mock_appointments', JSON.stringify(MOCK_APPOINTMENTS));
    }
  };

  // Reload data on init & when config changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle lead stage update
  const handleUpdateLeadStage = async (id: string, newStage: string) => {
    const client = getSupabaseClient();
    
    // Optimistic UI update
    setLeads(prev => prev.map(lead => lead.id === id ? { ...lead, stage: newStage } : lead));

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('leads')
          .update({ stage: newStage })
          .eq('id', id);

        if (error) throw error;
      } catch (err: any) {
        console.error('Error updating lead stage in Supabase:', err);
        setErrorNotice(`Erro ao atualizar lead no Supabase: ${err.message}`);
        // Re-sync
        loadData();
      }
    } else {
      // Mock update saved to local storage
      const updated = leads.map(lead => lead.id === id ? { ...lead, stage: newStage } : lead);
      localStorage.setItem('mock_leads', JSON.stringify(updated));
    }
  };

  // Handle lead deletion
  const handleDeleteLead = async (id: string) => {
    const client = getSupabaseClient();
    
    // Update local state
    setLeads(prev => prev.filter(lead => lead.id !== id));

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('leads')
          .delete()
          .eq('id', id);

        if (error) throw error;
      } catch (err: any) {
        console.error('Error deleting lead from Supabase:', err);
        setErrorNotice(`Erro ao deletar lead no Supabase: ${err.message}`);
        loadData();
      }
    } else {
      // Mock delete
      const updated = leads.filter(lead => lead.id !== id);
      localStorage.setItem('mock_leads', JSON.stringify(updated));
    }
  };

  // Handle lead creation
  const handleCreateLead = async (newLeadData: Omit<Lead, 'id' | 'created_at'>) => {
    const client = getSupabaseClient();
    const newId = `lead-${Math.random().toString(36).substr(2, 9)}`;
    const newLead: Lead = {
      id: newId,
      ...newLeadData,
      created_at: new Date().toISOString(),
    };

    // Optimistic insert
    setLeads(prev => [newLead, ...prev]);

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('leads')
          .insert(newLead);

        if (error) throw error;
      } catch (err: any) {
        console.error('Error inserting lead to Supabase:', err);
        setErrorNotice(`Erro ao salvar lead no Supabase: ${err.message}`);
        loadData();
      }
    } else {
      // Mock insert
      const updated = [newLead, ...leads];
      localStorage.setItem('mock_leads', JSON.stringify(updated));
    }
  };

  // Handle appointment status update (Aceitar / Recusar)
  const handleUpdateAppointmentStatus = async (id: string, newStatus: 'confirmed' | 'declined' | 'pending') => {
    const client = getSupabaseClient();

    // Update local state
    setAppointments(prev => prev.map(appt => appt.id === id ? { ...appt, status: newStatus } : appt));

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('appointments')
          .update({ status: newStatus })
          .eq('id', id);

        if (error) throw error;
      } catch (err: any) {
        console.error('Error updating appointment in Supabase:', err);
        setErrorNotice(`Erro ao atualizar agendamento no Supabase: ${err.message}`);
        loadData();
      }
    } else {
      // Mock update
      const updated = appointments.map(appt => appt.id === id ? { ...appt, status: newStatus } : appt);
      localStorage.setItem('mock_appointments', JSON.stringify(updated));
    }
  };

  // Handle appointment creation
  const handleCreateAppointment = async (newApptData: Omit<Appointment, 'id' | 'created_at'>) => {
    const client = getSupabaseClient();
    const newId = `appt-${Math.random().toString(36).substr(2, 9)}`;
    const newAppt: Appointment = {
      id: newId,
      ...newApptData,
      created_at: new Date().toISOString(),
    };

    // Insert locally
    setAppointments(prev => [newAppt, ...prev]);

    if (client && isDbConnected) {
      try {
        const { error } = await client
          .from('appointments')
          .insert(newAppt);

        if (error) throw error;
      } catch (err: any) {
        console.error('Error inserting appointment to Supabase:', err);
        setErrorNotice(`Erro ao salvar agendamento no Supabase: ${err.message}`);
        loadData();
      }
    } else {
      // Mock insert
      const updated = [newAppt, ...appointments];
      localStorage.setItem('mock_appointments', JSON.stringify(updated));
    }
  };

  // Reset all local demo data
  const handleResetDemoData = () => {
    if (confirm('Deseja redefinir os dados simulados para o padrão de fábrica? Isso limpará seus leads e agendamentos criados localmente.')) {
      localStorage.removeItem('mock_leads');
      localStorage.removeItem('mock_appointments');
      loadMockData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-200 transition-colors duration-150 font-sans pb-8">
      {/* Top Banner / Announcement for Database Connection Status */}
      <div className="bg-slate-900 text-white py-1.5 px-3 flex flex-wrap justify-between items-center gap-1.5 text-[11px] border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDbConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isDbConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </span>
          <span className="font-bold">
            {isDbConnected ? (
              <span className="flex items-center gap-1 text-slate-200">
                Conectado ao Supabase <Database className="w-3 h-3 text-emerald-400" />
              </span>
            ) : (
              <span className="text-slate-300 font-semibold">Modo Demo (Dados Fictícios Ativos)</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!isDbConnected && (
            <button 
              onClick={handleResetDemoData}
              className="text-[10px] text-slate-400 hover:text-white underline font-semibold"
            >
              Resetar dados locais
            </button>
          )}
          <button
            onClick={() => setIsConfigOpen(true)}
            className="flex items-center gap-1 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold rounded border border-slate-700 transition"
          >
            <Settings className="w-2.5 h-2.5" /> Configurar Supabase
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 mt-3.5 space-y-3.5">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white font-sans tracking-tight flex items-center gap-1.5">
                CRM e Gestor Clínico
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Acompanhe leads qualificados, gerencie solicitações de consultas e confirme agendamentos via WhatsApp num clique.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
              className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200/50 dark:border-slate-700/50"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={loadData}
              disabled={isLoading}
              className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition border border-slate-200/50 dark:border-slate-700/50 disabled:opacity-50 flex items-center gap-1 text-[11px] font-bold"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} /> Sincronizar
            </button>
          </div>
        </div>

        {/* Database Error Notice */}
        {errorNotice && (
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/15 border border-amber-200 dark:border-amber-900/40 rounded-lg flex gap-2.5 items-start">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11px]">
              <span className="font-bold text-amber-900 dark:text-amber-300 block">Aviso do Banco de Dados</span>
              <p className="text-amber-700 dark:text-amber-450 mt-0.5 whitespace-pre-wrap">{errorNotice}</p>
              <button 
                onClick={() => setIsConfigOpen(true)}
                className="mt-1 text-amber-800 dark:text-amber-300 hover:underline font-bold"
              >
                Como configurar tabelas no Supabase?
              </button>
            </div>
            <button 
              onClick={() => setErrorNotice(null)}
              className="ml-auto text-[10px] text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 font-bold"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Analytics Section */}
        <AnalyticsPanel leads={leads} appointments={appointments} />

        {/* Navigation Tabs bar */}
        <div className="flex border-b border-slate-200 dark:border-slate-800/80 gap-4 pt-1 shrink-0">
          <button
            onClick={() => setActiveTab('leads')}
            className={`pb-2 px-1 text-xs font-bold flex items-center gap-1.5 border-b-2 transition duration-100 ${
              activeTab === 'leads'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Gestão de Leads (CRM)</span>
            <span className="text-[9px] bg-slate-100 dark:bg-slate-900 px-1 py-0.2 rounded text-slate-655 dark:text-slate-400 font-bold border border-slate-200/50 dark:border-slate-800/40">
              {leads.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`pb-2 px-1 text-xs font-bold flex items-center gap-1.5 border-b-2 transition duration-100 ${
              activeTab === 'appointments'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Solicitações de Agendamento</span>
            {appointments.filter(a => a.status === 'pending').length > 0 && (
              <span className="text-[9px] bg-rose-500 text-white px-1.5 py-0.2 rounded-full font-bold">
                {appointments.filter(a => a.status === 'pending').length}
              </span>
            )}
          </button>
        </div>

        {/* Tabs Content */}
        {activeTab === 'leads' ? (
          <LeadKanban 
            leads={leads} 
            onUpdateLeadStage={handleUpdateLeadStage}
            onDeleteLead={handleDeleteLead}
            onOpenCreateLead={() => setIsCreateLeadOpen(true)}
          />
        ) : (
          <AppointmentSection 
            appointments={appointments}
            onUpdateStatus={handleUpdateAppointmentStatus}
            onOpenCreateAppointment={() => setIsCreateApptOpen(true)}
          />
        )}

      </div>

      {/* Modals */}
      <SupabaseConfigModal 
        isOpen={isConfigOpen} 
        onClose={() => setIsConfigOpen(false)} 
        onConfigChanged={loadData} 
      />

      <CreateLeadModal 
        isOpen={isCreateLeadOpen} 
        onClose={() => setIsCreateLeadOpen(false)} 
        onSubmit={handleCreateLead} 
      />

      <CreateAppointmentModal 
        isOpen={isCreateApptOpen} 
        onClose={() => setIsCreateApptOpen(false)} 
        onSubmit={handleCreateAppointment} 
      />
    </div>
  );
}
