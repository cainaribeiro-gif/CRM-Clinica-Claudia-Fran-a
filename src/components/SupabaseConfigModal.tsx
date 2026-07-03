import React, { useState, useEffect } from 'react';
import { Database, CheckCircle2, AlertTriangle, X, Copy, ExternalLink, HelpCircle } from 'lucide-react';
import { SupabaseConfig } from '../types';
import { getStoredConfig, saveStoredConfig, clearStoredConfig, getSupabaseClient } from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigChanged: () => void;
}

export default function SupabaseConfigModal({ isOpen, onClose, onConfigChanged }: SupabaseConfigModalProps) {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [status, setStatus] = useState<'disconnected' | 'testing' | 'connected' | 'error'>('disconnected');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    const config = getStoredConfig();
    if (config) {
      setUrl(config.url);
      setAnonKey(config.anonKey);
      setStatus('connected');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setStatus('error');
      setErrorMessage('Por favor, preencha todos os campos.');
      return;
    }

    setStatus('testing');
    setErrorMessage('');

    try {
      // Temporarily save to check
      const tempConfig: SupabaseConfig = { url: url.trim(), anonKey: anonKey.trim() };
      saveStoredConfig(tempConfig);

      const client = getSupabaseClient();
      if (!client) {
        throw new Error('Falha ao criar o cliente Supabase.');
      }

      // Test connection by fetching a single row or structure of leads
      const { error } = await client
        .from('leads')
        .select('id')
        .limit(1);

      if (error) {
        // If the table doesn't exist, it is a connection success but table warning
        if (error.code === 'PGRST116' || error.message.includes('not found') || error.message.includes('relation "public.leads" does not exist')) {
          setStatus('connected');
          setErrorMessage('Conectado com sucesso! Mas note que a tabela "leads" ainda não existe no seu Supabase. Copie o código SQL abaixo e execute no console do Supabase.');
        } else {
          throw error;
        }
      } else {
        setStatus('connected');
      }

      onConfigChanged();
    } catch (err: any) {
      console.error('Connection error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Erro ao conectar ao Supabase. Verifique a URL e a Anon Key.');
      clearStoredConfig();
    }
  };

  const handleClear = () => {
    clearStoredConfig();
    setUrl('');
    setAnonKey('');
    setStatus('disconnected');
    setErrorMessage('');
    onConfigChanged();
  };

  const sqlCode = `-- 1. Criação da tabela de Leads (CRM)
CREATE TABLE IF NOT EXISTS public.leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  service_interested TEXT,
  stage TEXT DEFAULT 'novo',
  value NUMERIC DEFAULT 0,
  date DATE,
  notes TEXT,
  source TEXT,
  custom_questions TEXT, -- Armazenado como JSON ou string de texto estruturado
  attached_files TEXT,    -- Armazenado como JSON ou links de arquivos
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Criação da tabela de Agendamentos
CREATE TABLE IF NOT EXISTS public.appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  patient_name TEXT,
  patient_phone TEXT,
  service_name TEXT,
  date DATE,
  time TEXT,
  status TEXT DEFAULT 'pending',
  type TEXT DEFAULT 'presencial',
  price NUMERIC DEFAULT 0,
  paid BOOLEAN DEFAULT FALSE,
  payment_method TEXT,
  video_link TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar política de acesso público para demonstração rápida (RSL opcional)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON public.leads FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON public.leads FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON public.leads FOR DELETE USING (true);

CREATE POLICY "Allow public read appts" ON public.appointments FOR SELECT USING (true);
CREATE POLICY "Allow public insert appts" ON public.appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update appts" ON public.appointments FOR UPDATE USING (true);
CREATE POLICY "Allow public delete appts" ON public.appointments FOR DELETE USING (true);`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-100">
      <div 
        id="supabase-config-modal"
        className="relative bg-white dark:bg-slate-900 rounded-lg shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Conectar ao Supabase</h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Integre o CRM ao seu próprio banco de dados real</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-655 dark:hover:text-slate-250 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* Status Indicator */}
          {status === 'connected' ? (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-lg flex gap-2.5">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-800 dark:text-emerald-300 text-xs">Conectado ao Supabase!</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  O aplicativo está lendo e escrevendo informações em tempo real no seu banco de dados.
                </p>
                <button 
                  onClick={handleClear}
                  className="mt-2 text-[10px] font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 underline"
                >
                  Desconectar banco de dados
                </button>
              </div>
            </div>
          ) : status === 'error' ? (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-lg flex gap-2.5">
              <AlertTriangle className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-rose-800 dark:text-rose-300 text-xs">Erro de Conexão</p>
                <p className="text-[11px] text-rose-750 dark:text-rose-400 mt-0.5">
                  {errorMessage}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/15 border border-amber-200/60 dark:border-amber-900/30 rounded-lg flex gap-2.5">
              <HelpCircle className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-800 dark:text-amber-300 text-xs">Modo de Demonstração Ativo</p>
                <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                  Você está usando dados locais fictícios. Para conectar seu Supabase real, insira os dados abaixo.
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleTestAndSave} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                SUPABASE PROJECT URL
              </label>
              <input 
                type="url" 
                required
                placeholder="https://your-project.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={status === 'testing'}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1">
                SUPABASE ANON KEY / API KEY
              </label>
              <input 
                type="password" 
                required
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                disabled={status === 'testing'}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={status === 'testing'}
                className="px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow transition flex items-center gap-1 disabled:opacity-50"
              >
                {status === 'testing' ? 'Testando Conexão...' : 'Testar e Conectar'}
              </button>
            </div>
          </form>

          {/* Setup Guide */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
                Setup do Banco de Dados
              </h4>
              <a 
                href="https://supabase.com" 
                target="_blank" 
                rel="noreferrer"
                className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 font-bold"
              >
                Abrir Supabase <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
            
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Para que seu aplicativo funcione corretamente, acesse o seu painel do Supabase e execute este script no <b>SQL Editor</b>:
            </p>

            <div className="relative group">
              <pre className="text-[10px] font-mono bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-850 max-h-40 overflow-y-auto text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {sqlCode}
              </pre>
              <button
                type="button"
                onClick={() => handleCopy(sqlCode, 'sql')}
                className="absolute top-2 right-2 p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 shadow-sm transition opacity-90 hover:opacity-100"
              >
                {copiedText === 'sql' ? (
                  <span className="text-[9px] font-sans font-bold text-emerald-600 dark:text-emerald-400 px-1">Copiado!</span>
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
