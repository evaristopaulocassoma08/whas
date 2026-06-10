/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, ShieldCheck, Check, Copy, FileCode, Shield, Server, Key } from 'lucide-react';

export function SupabaseView() {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const ddlSqlCode = `-- ==========================================
-- SCRIPT DE CRIAÇÃO DO BANCO DE DADOS POSTGRESQL (SUPABASE)
-- PLATAFORMA DE AUTOMAÇÃO DE WHATSAPP COM IA
-- DEPLOYMENT DE PRODUÇÃO ZAPANGOLA IA
-- ==========================================

-- 1. EXTENSÃO PARA GERAÇÃO DE UUID
create extension if not exists "uuid-ossp";

-- 2. TABELA DE EMPRESAS/TENANTS
create table public.companies (
    id uuid default gen_random_uuid() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    name text not null,
    phone text not null,
    address text,
    sector text,
    logo_url text,
    whatsapp_number text,
    whatsapp_status text default 'disconnected'::text,
    owner_id uuid references auth.users(id) on delete cascade not null
);

-- Habilitar Segurança RLS
alter table public.companies enable row level security;

-- Criar Políticas RLS de Tenant Separados
create policy "Usuários podem ver a própria empresa"
    on public.companies for select
    using (auth.uid() = owner_id);

create policy "Usuários podem atualizar a própria empresa"
    on public.companies for update
    using (auth.uid() = owner_id);


-- 3. TABELA DE PRODUTOS/CATÁLOGO
create table public.products (
    id uuid default gen_random_uuid() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    company_id uuid references public.companies(id) on delete cascade not null,
    name text not null,
    price numeric not null,
    description text,
    category text,
    image_url text,
    stock_qty integer default 0
);

alter table public.products enable row level security;

create policy "Empresas podem gerir os seus próprios produtos"
    on public.products for all
    using (company_id in (select id from public.companies where owner_id = auth.uid()));


-- 4. TABELA DE SERVIÇOS
create table public.services (
    id uuid default gen_random_uuid() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    company_id uuid references public.companies(id) on delete cascade not null,
    name text not null,
    price numeric not null,
    duration_mins integer not null,
    availability text
);

alter table public.services enable row level security;

create policy "Empresas podem gerir os seus próprios serviços"
    on public.services for all
    using (company_id in (select id from public.companies where owner_id = auth.uid()));


-- 5. TABELA DE TREINAMENTO IA
create table public.training_config (
    id uuid default gen_random_uuid() primary key,
    company_id uuid references public.companies(id) on delete cascade unique not null,
    company_description text,
    business_hours text,
    delivery_policy text,
    faqs jsonb default '[]'::jsonb,
    human_bypass_keywords text
);

alter table public.training_config enable row level security;

create policy "Empresas podem gerir o seu treinamento IA"
    on public.training_config for all
    using (company_id in (select id from public.companies where owner_id = auth.uid()));


-- 6. TABELA DE CLIENTES (CRM)
create table public.clients (
    id uuid default gen_random_uuid() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    company_id uuid references public.companies(id) on delete cascade not null,
    name text not null,
    phone text not null,
    tags text[] default '{}'::text[],
    notes text,
    stage text default 'lead'::text, -- 'lead' | 'negotiation' | 'customer' | 'conversion'
    last_contact_at timestamp with time zone default timezone('utc'::text, now())
);

alter table public.clients enable row level security;

create policy "Empresas podem gerir os seus próprios clientes CRM"
    on public.clients for all
    using (company_id in (select id from public.companies where owner_id = auth.uid()));
`;

  return (
    <div className="space-y-6" id="supabase-view">
      
      {/* Upper overview */}
      <div>
        <h3 className="font-display font-bold text-slate-800 text-lg leading-tight">Configurações para Implementação em Produção</h3>
        <p className="text-slate-400 text-xs">A nossa aplicação já está estruturada e pronta para ser migrada para o seu próprio ambiente de nuvem do Supabase. Aqui encontrará o script de base de dados e regras de segurança (RLS).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Educational guidelines */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <span className="text-xs text-slate-400 uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-3">
              <Shield className="w-4 h-4 text-emerald-500" /> Diretrizes de Segurança (RLS)
            </span>

            <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed font-sans">
              <p>
                O <strong>Row Level Security (RLS)</strong> no PostgreSQL do Supabase garante que os utilizadores de uma empresa nunca tenham acesso às faturas, produtos ou conversas WhatsApp de outra empresa parceira.
              </p>
              
              <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl space-y-2">
                <h5 className="font-bold text-emerald-950 font-display flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Multi-Tenant Ativo
                </h5>
                <p className="text-[11px] text-emerald-900">
                  Todas as tabelas do script de produção herdam a validação cruzada <code>company_id</code> autenticada pelo cabeçalho JWT do Supabase Auth.
                </p>
              </div>

              <p>
                Em produção, as chamadas à API oficial do WhatsApp Business carregarão dados usando webhooks integrados seguros diretamente nas tabelas <code>clients</code> e <code>messages</code> do Supabase.
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-200 space-y-4 shadow-sm">
            <span className="text-xs text-slate-400 uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-3">
              <Key className="w-4 h-4 text-emerald-400" /> Variáveis de Conexão Supabase
            </span>

            <div className="space-y-3 text-xs">
              <p className="text-slate-400 text-[11px]">
                Após criar o seu projeto no painel do Supabase, configure estas chaves nas suas variáveis de ambiente:
              </p>
              
              <div className="space-y-1 bg-slate-950 p-2.5 rounded hover:bg-slate-900 transition font-mono text-[10px] space-y-1.5 break-all border border-slate-800 text-slate-300">
                <div>SUPABASE_URL="https://xxx.supabase.co"</div>
                <div>SUPABASE_ANON_KEY="eyJhbG...anon_key"</div>
                <div>SUPABASE_SERVICE_ROLE="eyJhbG...service_key"</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Copiable SQL codes Block */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <span className="text-xs text-slate-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-emerald-500" /> DDL & Script RLS SQL Pronto a Usar
              </span>

              <button
                onClick={() => copyToClipboard(ddlSqlCode, 'sql')}
                className="text-xs bg-slate-100 hover:bg-emerald-500 hover:text-slate-950 px-3 py-1.5 rounded-lg font-mono font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedText === 'sql' ? (
                  <>✓ Copiado!</>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copiar SQL
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-950 rounded-xl overflow-hidden p-4 border border-slate-800 max-h-[360px] overflow-y-auto">
              <pre className="text-[10px] text-emerald-400 font-mono leading-normal select-all">
                {ddlSqlCode}
              </pre>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              * Nota: Pode executar este script diretamente no SQL Editor do painel administrativo do seu Supabase para criar a estrutura correta em 2 segundos!
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
