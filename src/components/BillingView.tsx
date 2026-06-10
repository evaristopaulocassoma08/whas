/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CreditCard, Check, AlertCircle, FileText, Upload, CheckCircle, Clock } from 'lucide-react';
import { Invoice, UserSession, CompanyConfig } from '../types';

interface BillingViewProps {
  invoices: Invoice[];
  session: UserSession;
  company: CompanyConfig;
  onUploadInvoiceProof: (invoiceId: string, proofName: string, refCode: string) => void;
  onTriggerPlanSelect: (plan: 'basic' | 'professional' | 'enterprise') => void;
}

export function BillingView({
  invoices,
  session,
  company,
  onUploadInvoiceProof,
  onTriggerPlanSelect
}: BillingViewProps) {
  
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'professional' | 'enterprise'>(
    session.plan === 'free' ? 'basic' : session.plan === 'enterprise' ? 'enterprise' : 'professional'
  );
  
  const [paymentMethod, setPaymentMethod] = useState<'unitel_money' | 'afrimoney' | 'transfer'>('transfer');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [refCodeInput, setRefCodeInput] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; type: 'success' | 'refused' } | null>(null);

  const showNotice = (text: string, type: 'success' | 'refused') => {
    setNotice({ text, type });
    setTimeout(() => setNotice(null), 8000);
  };

  const plans = [
    {
      id: 'basic' as const,
      name: 'Plano Básico',
      price: 15000, // KZ
      messages: '500 mensagens / mês',
      features: [
        'Dispositivo Único Conectado',
        'Treino IA Básico (Até 5 FAQs)',
        'Suporte por E-mail',
        'Filtros de transição básica'
      ],
      color: 'border-slate-200'
    },
    {
      id: 'professional' as const,
      name: 'Plano Profissional',
      price: 45000, // KZ
      messages: '5.000 mensagens / mês',
      features: [
        'Até 2 Dispositivos Vinculados',
        'Treino IA Ilimitado & Catálogo completo',
        'CRM Funil Avançado',
        'Apoio prioritário no WhatsApp',
        'Estatísticas detalhadas de conversão'
      ],
      color: 'border-emerald-400 ring-2 ring-emerald-500/20'
    },
    {
      id: 'enterprise' as const,
      name: 'Plano Empresarial',
      price: 110000, // KZ
      messages: 'Mensagens Ilimitadas',
      features: [
        'Dispositivos Ilimitados',
        'Hospedagem API Dedicada',
        'Segurança Row Level Security Customizada',
        'Gerente de Conta angolano dedicado',
        'Relatórios customizados por e-mail'
      ],
      color: 'border-slate-800 bg-slate-900 text-white'
    }
  ];

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceId || !refCodeInput) {
      showNotice("Por favor selecione a fatura pendente correspondente e forneça o código de referência da transferência.", "refused");
      return;
    }

    setUploadLoading(true);
    setTimeout(() => {
      onUploadInvoiceProof(
        selectedInvoiceId, 
        proofFile ? proofFile.name : `comprovativo_${paymentMethod}_${String(Date.now()).slice(-5)}.pdf`,
        refCodeInput
      );
      setUploadLoading(false);
      setSelectedInvoiceId(null);
      setRefCodeInput('');
      setProofFile(null);
      showNotice("Comprovante de pagamento submetido com sucesso! O administrador da ZapAngola revisará o seu depósito dentro de 2 horas úteis.", "success");
    }, 1500);
  };

  const currentPlanDetails = plans.find((p) => p.id === session.plan) || plans[1];

  return (
    <div className="space-y-6" id="billing-view">
      
      {/* Title */}
      <div>
        <h3 className="font-display font-bold text-slate-800 text-lg leading-tight">Configurações de Assinatura & Faturação</h3>
        <p className="text-slate-400 text-xs">Selecione o plano ideal para a sua empresa e realize o pagamento por transferência bancária ou carteiras digitais angolanas.</p>
      </div>

      {notice && (
        <div className={`p-4 rounded-xl border text-xs font-semibold flex items-start gap-2.5 transition ${
          notice.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${notice.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <p className="leading-relaxed">{notice.text}</p>
        </div>
      )}

      {/* Plan highlight / active */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400">Plano Ativo no Momento</span>
          <h4 className="font-display text-lg font-bold text-white capitalize">{currentPlanDetails.name}</h4>
          <p className="text-xs text-slate-400 leading-none">Capacidade contratada: <strong className="text-slate-200">{currentPlanDetails.messages}</strong></p>
        </div>
        
        <div className="text-xs text-right font-mono text-slate-400 space-y-1">
          <span>Próxima Cobrança: <strong className="text-white">10 de Julho de 2026</strong></span>
          <span className="block text-[10px] text-emerald-400/90 font-bold uppercase">Status de Conta: Sincronizada</span>
        </div>
      </div>

      {/* Plans comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="plans-comparison">
        {plans.map((p) => {
          const isSelected = p.id === selectedPlan;
          const isActivePlan = p.id === session.plan;

          return (
            <div 
              key={p.id} 
              className={`bg-white border rounded-2xl p-5 flex flex-col justify-between space-y-5 transition relative shadow-2xs ${p.color}`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <h5 className="font-display font-bold text-slate-900 text-sm">{p.name}</h5>
                  {isActivePlan && (
                    <span className="text-[9px] bg-emerald-500 text-slate-950 font-bold px-2 py-0.5 rounded uppercase tracking-wide">Ativo</span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-2xl font-display font-black text-slate-900">
                    {p.price.toLocaleString('pt-PT')} KZ
                  </span>
                  <span className="text-xs text-slate-400 font-mono block">/ mês faturado em AOA</span>
                </div>

                <span className="block text-xs text-emerald-500 font-bold font-mono">
                  {p.messages}
                </span>

                <ul className="space-y-2 text-xs text-slate-500 font-sans border-t border-slate-50 pt-3">
                  {p.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-tight">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {!isActivePlan && (
                <button
                  onClick={() => { setSelectedPlan(p.id); onTriggerPlanSelect(p.id); }}
                  className={`w-full text-xs font-bold py-2 px-3 rounded-lg cursor-pointer transition ${
                    isSelected 
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isSelected ? 'Plano Selecionado' : 'Mudar para este plano'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment methods and draft submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Payment instructions */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block border-b border-slate-50 pb-3">
            Passo 1: Efetue o Pagamento Offline
          </span>

          <p className="text-xs text-slate-500 leading-relaxed">
            Realize o pagamento correspondente ao plano selecionado (<strong className="text-slate-800">{plans.find((p) => p.id === selectedPlan)?.name} - {plans.find((p) => p.id === selectedPlan)?.price.toLocaleString('pt-PT')} KZ</strong>) utilizando as credenciais angolanas listadas abaixo:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Bank Transfer */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 break-all">
              <span className="font-bold text-slate-800 font-display">Transferência BFA/BAI</span>
              <p className="text-[10px] text-slate-500 leading-normal">
                Titular: ZapAngola Softwares S.A<br />
                <strong>BFA IBAN:</strong> AO06.0006.0000.4121.0987.1018.9<br />
                <strong>BAI IBAN:</strong> AO06.0040.0000.7711.2299.1028.9
              </p>
            </div>

            {/* Unitel Money */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 break-all">
              <span className="font-bold text-yellow-600 font-display">Unitel Money</span>
              <p className="text-[10px] text-slate-500 leading-normal">
                Utilize o menu rápido do seu telemóvel:<br />
                Digite <strong>*111#</strong><br />
                Número Carteira: <strong>923 121 098</strong>
              </p>
            </div>

            {/* Afrimoney */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 break-all">
              <span className="font-bold text-red-600 font-display">Afrimoney</span>
              <p className="text-[10px] text-slate-500 leading-normal">
                Utilize a carteira móvel Africell:<br />
                Digite <strong>*123#</strong><br />
                Número Carteira: <strong>955 888 111</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Draft upload form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block border-b border-slate-50 pb-3">
            Passo 2: Submeter Comprovativo de Pagamento
          </span>

          <form onSubmit={handleProofSubmit} className="space-y-3.5 text-xs text-slate-700">
            <div className="space-y-1">
              <label className="block font-semibold">1. Selecionar Fatura Pendente *</label>
              <select
                value={selectedInvoiceId || ''}
                required
                onChange={(e) => setSelectedInvoiceId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg bg-white px-2.5 py-2 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Selecione a fatura relacionada --</option>
                {invoices.filter((inv) => inv.status === 'pending').map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    Fatura #{inv.id} - {inv.planName} ({inv.amount.toLocaleString('pt-PT')} KZ)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block font-semibold">Canal do Pagamento *</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-lg bg-white px-2 py-2 text-xs focus:outline-none"
                >
                  <option value="transfer">BANCO Transfer</option>
                  <option value="unitel_money">Unitel Money</option>
                  <option value="afrimoney">Afrimoney</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold">Código Ref/ID Depósito *</label>
                <input
                  type="text"
                  required
                  value={refCodeInput}
                  onChange={(e) => setRefCodeInput(e.target.value)}
                  placeholder="EX: UTM-923121098"
                  className="w-full border border-slate-200 rounded-lg px-2 py-2 focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-semibold">Anexar Comprovante (Imagem ou PDF) *</label>
              <div className="border border-dashed border-slate-200 rounded-xl p-3.5 text-center bg-slate-50 flex flex-col items-center justify-center space-y-1 cursor-pointer hover:bg-slate-100 transition relative">
                <Upload className="w-5 h-5 text-slate-400" />
                <span className="block text-[10px] text-slate-500 font-semibold">Clica para anexar ficheiro de comprovativo</span>
                <span className="block text-[9px] text-slate-400 font-mono">Tamanho limite: 5MB</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setProofFile(e.target.files ? e.target.files[0] : null)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              {proofFile && (
                <span className="block text-[10px] text-emerald-600 font-mono bg-emerald-50 border border-emerald-100 p-1 rounded-md text-center">✓ Selecionado: {proofFile.name}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={uploadLoading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl text-xs cursor-pointer shadow transition"
            >
              {uploadLoading ? "Submetendo comprovativo..." : "Enviar Comprovante Pagamento"}
            </button>
          </form>
        </div>
      </div>

      {/* Invoice log / list historic */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100">
          <h4 className="font-display font-bold text-slate-900 text-sm">Histórico de Faturas de Assinatura</h4>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 text-slate-500 font-mono border-b border-slate-100">
            <tr>
              <th className="p-4 font-semibold uppercase">Fatura ID</th>
              <th className="p-4 font-semibold uppercase">Descrição Assinatura</th>
              <th className="p-4 font-semibold uppercase">Meio de Pagamento</th>
              <th className="p-4 font-semibold uppercase">ID Ref Depósito</th>
              <th className="p-4 font-semibold uppercase text-right">Valor AOA</th>
              <th className="p-4 font-semibold uppercase text-center">Status Confirmação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/40 transition">
                <td className="p-4 font-mono font-bold text-slate-900">#{inv.id}</td>
                <td className="p-4">Assinatura Mensal {inv.planName}</td>
                <td className="p-4 capitalize">{inv.paymentMethod === 'transfer' ? 'BFA Transfer' : inv.paymentMethod === 'unitel_money' ? 'Unitel Money' : 'Afrimoney'}</td>
                <td className="p-4 font-mono text-slate-400">{inv.referenceCode || "N/A"}</td>
                <td className="p-4 font-display font-medium text-slate-900 text-right">
                  {inv.amount.toLocaleString('pt-PT')} KZ
                </td>
                <td className="p-4 text-center">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                    inv.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                    inv.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {inv.status === 'approved' ? 'Confirmado' :
                     inv.status === 'rejected' ? 'Rejeitado' : 'Revisão Pendente'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
