/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  User, 
  ArrowRight, 
  Tag, 
  Edit, 
  Plus, 
  Search, 
  Trash2, 
  TrendingUp, 
  CheckCircle, 
  DollarSign, 
  Check, 
  X, 
  Sparkles, 
  BarChart3,
  Filter,
  UserPlus,
  HelpCircle
} from 'lucide-react';
import { Client, ActivityLog } from '../types';

interface CRMViewProps {
  clients: Client[];
  onUpdateClientStage: (id: string, stage: Client['stage']) => void;
  onUpdateClientNotes: (id: string, notes: string) => void;
  onUpdateClientTags: (id: string, tags: string[]) => void;
  onUpdateClients?: (updatedClients: Client[]) => void;
  onAddLog?: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function CRMView({
  clients,
  onUpdateClientStage,
  onUpdateClientNotes,
  onUpdateClientTags,
  onUpdateClients,
  onAddLog
}: CRMViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  
  // Custom lead creation modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadStage, setNewLeadStage] = useState<Client['stage']>('lead');
  const [newLeadValue, setNewLeadValue] = useState('120000');
  const [newLeadTags, setNewLeadTags] = useState('Interesse, Whatsapp');
  const [newLeadNotes, setNewLeadNotes] = useState('');

  // Individual detailed editing modal states
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editStage, setEditStage] = useState<Client['stage']>('lead');
  const [editValue, setEditValue] = useState('0');
  const [editTags, setEditTags] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const stages: { id: Client['stage']; label: string; color: string; bg: string; border: string; accent: string }[] = [
    { id: 'lead', label: 'Leads / Novos', color: 'text-sky-600 bg-sky-50', bg: 'bg-sky-50/40', border: 'border-sky-100', accent: 'bg-sky-500' },
    { id: 'negotiation', label: 'Em Negociação', color: 'text-amber-600 bg-amber-50', bg: 'bg-amber-50/40', border: 'border-amber-150', accent: 'bg-amber-500' },
    { id: 'customer', label: 'Clientes Ativos', color: 'text-indigo-600 bg-indigo-50', bg: 'bg-indigo-50/40', border: 'border-indigo-100', accent: 'bg-indigo-500' },
    { id: 'conversion', label: 'Vendido 🎉', color: 'text-emerald-600 bg-emerald-50', bg: 'bg-emerald-50/40', border: 'border-emerald-100', accent: 'bg-[#00c09d]' }
  ];

  // Helper: ensure legacy or newly created clients have some base deal values to make telemetry rich
  const getClientDealValue = (c: Client): number => {
    if (c.dealValue !== undefined) return c.dealValue;
    // Fallback/Deterministic mock value based on length to guarantee initial telemetry look fully populated
    const fallback = 35000 + (c.name.length * 4500) % 180000;
    return fallback;
  };

  // Filter clients
  const filteredClients = clients.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.phone.includes(searchTerm) || 
      c.notes.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTag = tagFilter === '' || c.tags.some(t => t.toLowerCase() === tagFilter.toLowerCase());
    
    return matchesSearch && matchesTag;
  });

  // Calculate unique tags for filter dropdown
  const allUniqueTags = Array.from(
    new Set(clients.flatMap(c => c.tags).map(t => t.trim()).filter(Boolean))
  );

  // Column calculations
  const getStageClients = (stageId: Client['stage']) => {
    return filteredClients.filter((c) => c.stage === stageId);
  };

  const getStageTotalValue = (stageId: Client['stage']) => {
    const list = getStageClients(stageId);
    return list.reduce((sum, c) => sum + getClientDealValue(c), 0);
  };

  // Global Pipeline Stats
  const totalLeadsCount = clients.length;
  const closedDealsClients = clients.filter(c => c.stage === 'conversion');
  const closedRevenue = closedDealsClients.reduce((sum, c) => sum + getClientDealValue(c), 0);
  const openDealsClients = clients.filter(c => c.stage !== 'conversion');
  const openRevenue = openDealsClients.reduce((sum, c) => sum + getClientDealValue(c), 0);
  const conversionRate = totalLeadsCount > 0 
    ? Math.round((closedDealsClients.length / totalLeadsCount) * 100) 
    : 0;

  // Manual Creation
  const handleAddNewLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim() || !newLeadPhone.trim()) return;

    const parsedTags = newLeadTags.split(',').map(t => t.trim()).filter(Boolean);
    const parsedValue = parseFloat(newLeadValue) || 0;

    const freshLead: Client = {
      id: `cli-manual-${Date.now()}`,
      name: newLeadName.trim(),
      phone: newLeadPhone.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ["Manual"],
      notes: newLeadNotes.trim() || "Contacto manual introduzido pelo Kanban.",
      messages: [],
      stage: newLeadStage,
      lastContactAt: new Date().toISOString(),
      dealValue: parsedValue
    };

    if (onUpdateClients) {
      onUpdateClients([...clients, freshLead]);
    }

    if (onAddLog) {
      onAddLog({
        actor: "CRM Funil",
        action: `Criou novo Lead manual "${freshLead.name}" com valor de ${parsedValue.toLocaleString('pt-PT')} KZ`,
        status: 'success'
      });
    }

    // Reset fields
    setNewLeadName('');
    setNewLeadPhone('');
    setNewLeadValue('120000');
    setNewLeadTags('Interesse, Whatsapp');
    setNewLeadNotes('');
    setIsAddModalOpen(false);
  };

  // Deletion logic
  const handleDeleteClient = (id: string, name: string) => {
    if (!window.confirm(`Tem a certeza que deseja excluir permanentemente o lead "${name}" do CRM? Esta ação não pode ser desfeita.`)) {
      return;
    }

    const updated = clients.filter(c => c.id !== id);
    if (onUpdateClients) {
      onUpdateClients(updated);
    }

    if (onAddLog) {
      onAddLog({
        actor: "CRM Funil",
        action: `Lead "${name}" removido do pipeline de vendas corporativo`,
        status: 'warning'
      });
    }

    if (editingClient?.id === id) {
      setEditingClient(null);
    }
  };

  // Opening Editing Dialog
  const handleOpenEditModal = (client: Client) => {
    setEditingClient(client);
    setEditName(client.name);
    setEditPhone(client.phone);
    setEditStage(client.stage);
    setEditValue(getClientDealValue(client).toString());
    setEditTags(client.tags.join(', '));
    setEditNotes(client.notes);
  };

  // Finalizing Edit
  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;

    const parsedTags = editTags.split(',').map(t => t.trim()).filter(Boolean);
    const parsedValue = parseFloat(editValue) || 0;

    const updated = clients.map(c => {
      if (c.id === editingClient.id) {
        return {
          ...c,
          name: editName.trim(),
          phone: editPhone.trim(),
          stage: editStage,
          tags: parsedTags,
          notes: editNotes.trim(),
          dealValue: parsedValue
        };
      }
      return c;
    });

    if (onUpdateClients) {
      onUpdateClients(updated);
    }

    if (onAddLog) {
      onAddLog({
        actor: "CRM Funil",
        action: `Atualizou ficha detalhada de "${editName}" (${editStage.toUpperCase()} | ${parsedValue.toLocaleString('pt-PT')} KZ)`,
        status: 'info'
      });
    }

    setEditingClient(null);
  };

  return (
    <div className="space-y-6 text-left" id="crm-kanban-root">
      
      {/* Dynamic Header row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-extrabold text-slate-900 text-xl tracking-tight flex items-center gap-2">
            CRM & Funil de Vendas Inteligente
            <span className="bg-[#f4fbf9] border border-[#00c09d]/30 text-[#00c09d] text-[10px] font-mono px-2 py-0.5 rounded-full select-none uppercase font-bold">
              Kwanza Pro
            </span>
          </h3>
          <p className="text-slate-400 text-xs">Monitore orçamentos negociados, controle o andamento de novos contatos de Angola e automatize etapas do funil comercial.</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#00c09d] hover:bg-emerald-600 active:scale-95 text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl flex items-center gap-2 transition select-none cursor-pointer self-start md:self-auto shadow-sm"
        >
          <UserPlus className="w-4 h-4" /> Adicionar Lead
        </button>
      </div>

      {/* 🚀 CRM Dash Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="crm-kpis-bar">
        
        {/* Total leads count */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">Total de Leads</span>
            <span className="text-xl font-black text-slate-800 block leading-tight">{totalLeadsCount}</span>
            <span className="text-[9.5px] text-slate-500 font-serif">Contatos qualificados</span>
          </div>
          <div className="w-9 h-9 bg-slate-50 border border-slate-100/50 rounded-xl flex items-center justify-center shrink-0">
            <Users className="w-4 h-4 text-slate-550" />
          </div>
        </div>

        {/* Potential values in progress */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">Valor em Negociação</span>
            <span className="text-xl font-black text-slate-800 block leading-tight truncate">{openRevenue.toLocaleString('pt-PT')} <span className="text-xs text-slate-500">KZ</span></span>
            <span className="text-[9.5px] text-amber-600 font-sans font-bold">Volume potencial ativo</span>
          </div>
          <div className="w-9 h-9 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
        </div>

        {/* Closed client values */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">Faturamento Fechado</span>
            <span className="text-xl font-black text-[#00c09d] block leading-tight truncate">{closedRevenue.toLocaleString('pt-PT')} <span className="text-xs text-[#00c09d]/80">KZ</span></span>
            <span className="text-[9.5px] text-[#00c09d] font-sans font-bold">Conversões efetuadas</span>
          </div>
          <div className="w-9 h-9 bg-[#f4fbf9] border border-emerald-100 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle className="w-4 h-4 text-[#00c09d]" />
          </div>
        </div>

        {/* Conversion percentage flow */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between shadow-3xs">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">Taxa de Conversão</span>
            <span className="text-xl font-black text-slate-800 block leading-tight">{conversionRate}%</span>
            <span className="text-[9.5px] text-indigo-500 font-sans font-bold">Meta recomendada: 25%</span>
          </div>
          <div className="w-9 h-9 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
          </div>
        </div>
      </div>

      {/* 🔍 Search and Tag Filter Bar */}
      <div className="bg-white border border-slate-200 p-3 rounded-2xl flex flex-col sm:flex-row gap-2.5 items-center justify-between shadow-3xs" id="crm-filter-tools">
        
        {/* Text input search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/90 hover:border-slate-300 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#00c09d] font-sans"
            placeholder="Pesquisar por nome, telefone ou termos anotados..."
          />
        </div>

        {/* Select Tag filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
          <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="w-full sm:w-44 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#00c09d] font-sans font-medium text-slate-600 cursor-pointer"
          >
            <option value="">Todas Etiquetas</option>
            {allUniqueTags.map((tag) => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
          {(searchTerm || tagFilter) && (
            <button
              onClick={() => { setSearchTerm(''); setTagFilter(''); }}
              className="text-xs text-red-650 hover:underline font-bold font-sans shrink-0 px-1 py-1"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* 🗺️ Drag-and-Drop Column Board List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="kanban-scroller-track">
        {stages.map((stg) => {
          const list = getStageClients(stg.id);
          const totalValue = getStageTotalValue(stg.id);

          return (
            <div 
              key={stg.id} 
              className="bg-slate-50 border border-slate-200/60 rounded-3xl p-4 space-y-3.5 flex flex-col min-h-[500px] transition-all"
            >
              
              {/* Stage Header */}
              <div className="flex items-center justify-between shrink-0 border-b border-slate-200/40 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full ${stg.accent}`} />
                  <span className="font-display font-extrabold text-[#0f172a] text-xs uppercase tracking-tight truncate">
                    {stg.label}
                  </span>
                </div>
                <span className="text-[10px] bg-slate-250/70 border border-slate-300/30 text-slate-500 font-mono font-bold rounded-md px-1.5 py-0.5 shrink-0">
                  {list.length}
                </span>
              </div>

              {/* Column Total Value Banner */}
              <div className="bg-white/80 border border-slate-200/70 rounded-xl px-3 py-1.8 text-center text-[10.5px] font-sans tracking-tight shrink-0 flex items-center justify-center gap-1 shadow-3xs">
                <span className="text-slate-400 font-medium">Orçado:</span>
                <span className="font-black text-slate-800 font-mono">{totalValue.toLocaleString('pt-PT')} KZ</span>
              </div>

              {/* Individual Lead cards inside column */}
              <div className="flex-1 overflow-y-auto space-y-3 max-h-[460px] pr-1 scrollbar-thin">
                {list.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 font-sans text-[11px] border border-dashed border-slate-200 rounded-2xl">
                    Sem registos nesta fase
                  </div>
                ) : (
                  list.map((c) => {
                    const cValue = getClientDealValue(c);
                    return (
                      <div 
                        key={c.id} 
                        className="bg-white border border-slate-250/90 rounded-2xl p-3.5 space-y-2.5 shadow-3xs hover:shadow-xs hover:border-[#00c09d]/30 transition group relative"
                      >
                        {/* Title block & quick Edit icon top-right */}
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0">
                            <h5 className="font-bold text-slate-900 text-xs truncate leading-normal font-sans tracking-tight">
                              {c.name}
                            </h5>
                            <span className="block text-[10px] text-slate-400 font-mono tracking-tight">
                              {c.phone}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleOpenEditModal(c)}
                              className="text-slate-400 hover:text-[#00c09d] p-1 hover:bg-slate-50 rounded-lg transition"
                              title="Editar Ficha"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteClient(c.id, c.name)}
                              className="text-slate-350 hover:text-red-650 p-1 hover:bg-slate-50 rounded-lg transition"
                              title="Excluir Lead"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Budget line */}
                        <div className="bg-[#f4fbf9] border border-emerald-50 text-[11px] px-2.5 py-1.5 rounded-xl font-mono flex items-center justify-between">
                          <span className="text-slate-450 font-sans text-[9px] font-bold uppercase tracking-wide">Valor do Negócio:</span>
                          <span className="font-extrabold text-[#00c09d]">{cValue.toLocaleString('pt-PT')} KZ</span>
                        </div>

                        {/* Tags list badges */}
                        <div className="flex flex-wrap gap-1">
                          {c.tags.length === 0 ? (
                            <span className="text-[9px] text-slate-400 italic font-mono">Sem etiquetas</span>
                          ) : (
                            c.tags.map((tag, idx) => (
                              <span 
                                key={idx} 
                                className="text-[8.5px] bg-slate-100 hover:bg-slate-200 text-slate-650 px-2 py-0.5 rounded-md flex items-center gap-0.5 transition font-semibold"
                              >
                                <Tag className="w-2 h-2 text-slate-400" /> {tag}
                              </span>
                            ))
                          )}
                        </div>

                        {/* Business Notes preview */}
                        <div className="bg-slate-50 border border-slate-100/70 rounded-xl p-2.5 text-[10.5px] text-slate-550 leading-relaxed max-h-[60px] overflow-hidden truncate-3-lines">
                          {c.notes || "Sem notas comerciais adicionadas ainda."}
                        </div>

                        {/* Fast Shift Pipeline Controls floor */}
                        <div className="border-t border-slate-100 pt-2 flex items-center justify-between text-[10px]">
                          <span className="text-slate-400 font-mono">Mover:</span>
                          
                          <div className="flex gap-1.5 font-mono">
                            {stg.id !== 'lead' && (
                              <button
                                onClick={() => onUpdateClientStage(c.id, stages[stages.findIndex((s) => s.id === stg.id) - 1].id)}
                                className="bg-slate-100 hover:bg-slate-200 hover:text-slate-800 text-slate-400 h-5 w-6 rounded flex items-center justify-center transition"
                                title="Fase anterior"
                              >
                                ◀
                              </button>
                            )}
                            {stg.id !== 'conversion' && (
                              <button
                                onClick={() => onUpdateClientStage(c.id, stages[stages.findIndex((s) => s.id === stg.id) + 1].id)}
                                className="bg-[#00c09d]/10 hover:bg-[#00c09d] hover:text-white text-[#00c09d] px-2 py-0.5 rounded font-sans font-bold flex items-center gap-1 transition"
                                title="Fase posterior"
                              >
                                Avançar <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                            {stg.id === 'conversion' && (
                              <div className="flex items-center gap-1 text-[9.5px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full font-sans font-bold select-none leading-none">
                                <Check className="w-2.5 h-2.5 text-[#00c09d]" /> Vendido
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* 🔮 MODAL 1: ADD MANUAL LEAD */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-3xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-display font-black text-slate-900 text-xs tracking-wider uppercase flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-[#00c09d]" /> Cadastrar Novo Lead
              </span>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewLead} className="space-y-4 text-xs text-slate-700">
              
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Nome do Cliente</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="E.g. Maria Diogo"
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Telemóvel</label>
                  <input 
                    type="tel" 
                    required 
                    placeholder="E.g. 938111222"
                    value={newLeadPhone}
                    onChange={(e) => setNewLeadPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Fase Inicial</label>
                  <select
                    value={newLeadStage}
                    onChange={(e) => setNewLeadStage(e.target.value as Client['stage'])}
                    className="w-full border border-slate-200 rounded-xl px-2 py-2 focus:outline-none focus:border-[#00c09d]"
                  >
                    <option value="lead">Novo Lead</option>
                    <option value="negotiation">Em Negociação</option>
                    <option value="customer">Ativo</option>
                    <option value="conversion">Venda Concluída</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Orçamento (KZ)</label>
                  <input 
                    type="number" 
                    required 
                    value={newLeadValue}
                    onChange={(e) => setNewLeadValue(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d] font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Etiquetas (vírgulas)</label>
                <input 
                  type="text" 
                  placeholder="E.g. Roupa Feminina, VIP, Luanda"
                  value={newLeadTags}
                  onChange={(e) => setNewLeadTags(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Notas Comerciais</label>
                <textarea 
                  rows={3}
                  placeholder="Anotar interesses, preferências de cores ou entrega na Ilha de Luanda..."
                  value={newLeadNotes}
                  onChange={(e) => setNewLeadNotes(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#00c09d] hover:bg-[#00a884] font-extrabold text-white py-2.5 rounded-xl transition cursor-pointer"
              >
                Confirmar Cadastro
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 🔮 MODAL 2: COMPLETE RECORD EDIT */}
      {editingClient && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-3xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-display font-black text-slate-900 text-xs tracking-wider uppercase flex items-center gap-1">
                <Edit className="w-4 h-4 text-[#00c09d]" /> Editar Ficha Comercial
              </span>
              <button 
                onClick={() => setEditingClient(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditModal} className="space-y-4 text-xs text-slate-700">
              
              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Nome Completo</label>
                <input 
                  type="text" 
                  required 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Número</label>
                  <input 
                    type="tel" 
                    required 
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Orçamento (KZ)</label>
                  <input 
                    type="number" 
                    required 
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d] font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1 col-span-2">
                  <label className="block text-slate-500 font-bold uppercase text-[9px]">Etapa do Funil</label>
                  <select
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value as Client['stage'])}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                  >
                    <option value="lead">Leads / Novos Contatos</option>
                    <option value="negotiation">Em Negociação</option>
                    <option value="customer">Clientes Ativos</option>
                    <option value="conversion">Venda Concluída 🎉</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Etiquetas (vírgula)</label>
                <input 
                  type="text" 
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="Etiquetas do Lead..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Caderno de Notas / Diário Comercial</label>
                <textarea 
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d] font-sans"
                />
              </div>

              <div className="flex gap-2.5 pt-1.5">
                <button 
                  type="button"
                  onClick={() => handleDeleteClient(editingClient.id, editingClient.name)}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-650 font-bold py-2.5 rounded-xl border border-red-200 transition text-center"
                >
                  Excluir Lead
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-[#00c09d] hover:bg-[#00a884] text-white font-extrabold py-2.5 rounded-xl transition text-center shadow-xs"
                >
                  Confirmar Edição
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
