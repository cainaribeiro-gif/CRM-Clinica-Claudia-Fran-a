import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from '../types';

let supabaseClientInstance: SupabaseClient | null = null;
let currentConfig: SupabaseConfig | null = null;

// Load config from environment variables or localStorage
export function getStoredConfig(): SupabaseConfig | null {
  // Check env vars first
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
  
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  // Fallback to localStorage
  try {
    const stored = localStorage.getItem('supabase_config');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error parsing stored Supabase config:', e);
  }

  return null;
}

export function saveStoredConfig(config: SupabaseConfig): void {
  try {
    localStorage.setItem('supabase_config', JSON.stringify(config));
    // Reset instance so it recreates on next retrieval
    supabaseClientInstance = null;
    currentConfig = config;
  } catch (e) {
    console.error('Error saving Supabase config:', e);
  }
}

export function clearStoredConfig(): void {
  try {
    localStorage.removeItem('supabase_config');
    supabaseClientInstance = null;
    currentConfig = null;
  } catch (e) {
    console.error('Error clearing Supabase config:', e);
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseClientInstance) {
    return supabaseClientInstance;
  }

  const config = getStoredConfig();
  if (config && config.url && config.anonKey) {
    try {
      supabaseClientInstance = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        }
      });
      currentConfig = config;
      return supabaseClientInstance;
    } catch (e) {
      console.error('Failed to initialize Supabase client:', e);
      supabaseClientInstance = null;
      return null;
    }
  }

  return null;
}

// Utility to check if a valid configuration is available
export function isSupabaseConfigured(): boolean {
  return getStoredConfig() !== null;
}

// Custom hook / functions to handle mock data fallback
export const MOCK_LEADS = [
  {
    id: 'lead-1',
    name: 'Ana Beatriz Souza',
    email: 'ana.beatriz@gmail.com',
    phone: '11988887777',
    whatsapp: '11988887777',
    service_interested: 'Consulta Dermatologia',
    stage: 'novo',
    value: 250.00,
    date: '2026-07-05',
    notes: 'Paciente busca consulta estética para melasma. Viu anúncio no Instagram.',
    source: 'Instagram',
    custom_questions: JSON.stringify({ 'Já realizou procedimentos antes?': 'Não', 'Principal queixa': 'Manchas na pele' }),
    attached_files: JSON.stringify([{ name: 'foto_rosto.jpg', url: '#' }]),
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
  },
  {
    id: 'lead-2',
    name: 'Carlos Eduardo Oliveira',
    email: 'carlos.edu@yahoo.com.br',
    phone: '21977776666',
    whatsapp: '21977776666',
    service_interested: 'Fisioterapia Esportiva',
    stage: 'contato',
    value: 180.00,
    date: '2026-07-04',
    notes: 'Entrou em contato perguntando sobre pacotes de 10 sessões para reabilitação de joelho.',
    source: 'Google Pesquisa',
    custom_questions: JSON.stringify({ 'Tipo de lesão': 'LCA rompido', 'Pratica esportes?': 'Futebol amador' }),
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
  },
  {
    id: 'lead-3',
    name: 'Mariana Costa Ramos',
    email: 'mari.costa@outlook.com',
    phone: '31966665555',
    whatsapp: '31966665555',
    service_interested: 'Nutrição Clínica',
    stage: 'proposta',
    value: 300.00,
    date: '2026-07-03',
    notes: 'Proposta de acompanhamento trimestral enviada. Aguardando retorno.',
    source: 'Indicação',
    custom_questions: JSON.stringify({ 'Objetivo principal': 'Emagrecimento saudável' }),
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
  },
  {
    id: 'lead-4',
    name: 'Roberto Silva Santos',
    email: 'roberto.santos@gmail.com',
    phone: '11955554444',
    whatsapp: '11955554444',
    service_interested: 'Consulta Dermatologia',
    stage: 'fechado',
    value: 250.00,
    date: '2026-06-30',
    notes: 'Fechou o procedimento de peeling químico também.',
    source: 'Google Maps',
    created_at: new Date(Date.now() - 3600000 * 120).toISOString(), // 5 days ago
  },
  {
    id: 'lead-5',
    name: 'Juliana Pires Mendes',
    email: 'ju.pires@hotmail.com',
    phone: '11944443333',
    whatsapp: '11944443333',
    service_interested: 'Limpeza de Pele Profunda',
    stage: 'perdido',
    value: 120.00,
    date: '2026-06-25',
    notes: 'Achou o preço alto e preferiu fazer perto de casa.',
    source: 'Facebook Ads',
    created_at: new Date(Date.now() - 3600000 * 180).toISOString(), // 7.5 days ago
  },
];

export const MOCK_APPOINTMENTS = [
  {
    id: 'appt-1',
    patient_id: 'pat-1',
    patient_name: 'Doutor Arthur Lima (Exemplo)',
    patient_phone: '11999998888',
    service_name: 'Avaliação Inicial Dermatologia',
    date: '2026-07-06',
    time: '14:30',
    status: 'pending',
    type: 'presencial',
    price: 250.00,
    paid: false,
    payment_method: 'Pix',
    notes: 'Paciente relatou urgência devido a alergia severa.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'appt-2',
    patient_id: 'pat-2',
    patient_name: 'Gabriela Vasconcelos',
    patient_phone: '21988885555',
    service_name: 'Retorno Fisioterapia',
    date: '2026-07-06',
    time: '09:00',
    status: 'confirmed',
    type: 'presencial',
    price: 150.00,
    paid: true,
    payment_method: 'Pix',
    video_link: '',
    notes: 'Quarta sessão de reabilitação.',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'appt-3',
    patient_id: 'pat-3',
    patient_name: 'Lucas Antunes Rocha',
    patient_phone: '31977774444',
    service_name: 'Consulta de Telemedicina Nutricional',
    date: '2026-07-07',
    time: '16:00',
    status: 'pending',
    type: 'online',
    price: 220.00,
    paid: false,
    payment_method: 'Cartão de Crédito',
    video_link: 'https://meet.google.com/abc-defg-hij',
    notes: 'Primeira consulta online.',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'appt-4',
    patient_id: 'pat-4',
    patient_name: 'Fernanda Lima Castro',
    patient_phone: '11966663333',
    service_name: 'Sessão Limpeza de Pele',
    date: '2026-07-05',
    time: '11:00',
    status: 'declined',
    type: 'presencial',
    price: 130.00,
    paid: false,
    notes: 'Não pôde comparecer por conflito de agenda no trabalho.',
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  }
];
