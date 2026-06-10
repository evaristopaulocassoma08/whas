/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Check, X, FileText, Globe, AlertCircle, Database, Users, MessageSquare } from 'lucide-react';
import { Invoice, ActivityLog } from '../types';

interface AdminViewProps {
  invoices: Invoice[];
  logs: ActivityLog[];
  onApproveInvoice: (id: string, approve: boolean) => Promise<void>;
  globalStats: {
    totalMessagesSent: number;
    totalClientsServed: number;
    aiAccuracy: number;
    activeCompanies: number;
  };
}

export function AdminView({
  invoices,
  logs,
  onApproveInvoice,
  globalStats
}: AdminViewProps) {
  
  const pendingInvoices = invoices.filter((inv) => inv.status === 'pending');

  return (
    <div className="space-y-6" id="admin-view">
      
      {/* Overview heading */}
      <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 z-10">
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Consola de Admin Central ZapAngola
          </span>
          <h3 className="font-display text-lg font-bold">Painel de Controlo do Revendedor SaaS</h3>
          <p className="text-xs text-slate-400">Gerencie planos de empresas parceiras, audite faturas por Unitel Money e libere acessos de Inteligência Artificial.</p>
        </div>

        <div className="text-xs font-mono text-slate-400 z-10">
          <span>Controlo Global de Redundância: <strong className="text-emerald-400">Ativo</strong></span>
        </div>
        <div className="absolute top-0 right-0 w-80 h-full bg-emerald-500/5 blur-3xl rounded-full"></div>
      </div>

      {/* Grid statistics global */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="admin-global-metrics">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between text-xs text-slate-500">
          <div className="space-y-1">
            <span className="block font-mono uppercase text-[10px]">Empresas Registadas</span>
            <span className="block font-display font-black text-slate-900 text-lg">{globalStats.activeCompanies} parceiros</span>
          </div>
          <div className="p-2.5 bg-slate-100 rounded-lg text-slate-500">
            <Globe className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between text-xs text-slate-500">
          <div className="space-y-1">
            <span className="block font-mono uppercase text-[10px]">Total Mensagens IA</span>
            <span className="block font-display font-black text-slate-900 text-lg">{(globalStats.totalMessagesSent * 43).toLocaleString('pt-PT')} faturadas</span>
          </div>
          <div className="p-2.5 bg-slate-100 rounded-lg text-slate-500">
            <MessageSquare className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between text-xs text-slate-500">
          <div className="space-y-1">
            <span className="block font-mono uppercase text-[10px]">Aprovações pendentes</span>
            <span className="block font-display font-black text-slate-900 text-lg">{pendingInvoices.length} faturas</span>
          </div>
          <div className={`p-2.5 bg-amber-50 rounded-lg ${pendingInvoices.length > 0 ? 'text-amber-500' : 'text-slate-400'}`}>
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between text-xs text-slate-500">
          <div className="space-y-1">
            <span className="block font-mono uppercase text-[10px]">Precisão Gemini API</span>
            <span className="block font-display font-black text-slate-900 text-lg">{globalStats.aiAccuracy}.4% operacional</span>
          </div>
          <div className="p-2.5 bg-slate-100 rounded-lg text-slate-500">
            <Database className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Pending approvals section */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="font-display font-bold text-slate-900 text-sm">Comprovativos de Fatura Pendentes de Aprovação ({pendingInvoices.length})</h4>
          <span className="text-xs text-slate-400 font-mono">Modo de Moderação Instantâneo</span>
        </div>

        {pendingInvoices.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs font-sans">
            Não há faturas de depósito pendentes no momento. Todas as transações foram revisadas.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingInvoices.map((inv) => (
              <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded font-bold">#Fatura {inv.id}</span>
                    <span className="font-semibold text-slate-900">{inv.companyName}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px] text-slate-500 leading-normal">
                    <div>
                      <span className="block font-mono uppercase text-[9px] text-slate-400">Plano Selecionado</span>
                      <strong className="text-slate-800 font-semibold">{inv.planName}</strong>
                    </div>
                    <div>
                      <span className="block font-mono uppercase text-[9px] text-slate-400">Meio Pagamento</span>
                      <span className="capitalize">{inv.paymentMethod === 'transfer' ? 'BFA Transfer' : inv.paymentMethod === 'unitel_money' ? 'Unitel Money' : 'Afrimoney'}</span>
                    </div>
                    <div>
                      <span className="block font-mono uppercase text-[9px] text-slate-400">Código Referência</span>
                      <strong className="text-slate-800 font-mono">{inv.referenceCode}</strong>
                    </div>
                    <div>
                      <span className="block font-mono uppercase text-[9px] text-slate-400">Documento Anexado</span>
                      <span className="text-emerald-500 hover:underline cursor-pointer font-mono truncate max-w-[120px] block">
                        {inv.proofName || 'comprovativo_upload.pdf'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  <div className="space-y-0.5 text-right mr-3 hidden sm:block">
                    <span className="block text-[9px] font-mono uppercase text-slate-400">Valor Fatura</span>
                    <span className="block font-display font-black text-slate-900 text-sm">{inv.amount.toLocaleString('pt-PT')} KZ</span>
                  </div>

                  <button
                    onClick={() => onApproveInvoice(inv.id, false)}
                    className="p-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg cursor-pointer transition font-mono hover:shadow-xs flex items-center gap-1"
                    title="Recusar comprovativo"
                  >
                    <X className="w-3.5 h-3.5" /> Rejeitar
                  </button>
                  <button
                    onClick={() => onApproveInvoice(inv.id, true)}
                    className="p-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg cursor-pointer transition shadow hover:shadow-md flex items-center gap-1"
                    title="Aprovar comprovativo e liberar plano"
                  >
                    <Check className="w-3.5 h-3.5" /> Aprovar Depósito
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
