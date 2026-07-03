/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Lead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  service_interested?: string;
  stage: 'novo' | 'contato' | 'proposta' | 'fechado' | 'perdido' | string;
  value: number;
  date?: string;
  notes?: string;
  source?: string;
  custom_questions?: string; // JSON or structured text
  attached_files?: string;    // JSON or links
  created_at?: string;
}

export interface Appointment {
  id: string;
  patient_id?: string;
  patient_name?: string;
  patient_phone?: string;
  service_name?: string;
  date?: string;
  time?: string;
  status: 'pending' | 'confirmed' | 'declined' | string;
  type: 'presencial' | 'online' | string;
  price: number;
  paid: boolean;
  payment_method?: string;
  video_link?: string;
  notes?: string;
  created_at?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
