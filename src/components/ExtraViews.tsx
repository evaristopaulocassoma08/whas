/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Megaphone, 
  Users, 
  UsersRound, 
  Zap, 
  Plus, 
  Search, 
  Send, 
  Bot, 
  ShieldCheck, 
  FileText, 
  MessageSquare, 
  Play, 
  PlusCircle, 
  FileCheck, 
  UserPlus, 
  Settings, 
  Globe,
  Trash2
} from 'lucide-react';
import { Client, ActivityLog } from '../types';

// ==========================================
// 1. BROADCAST VIEW (Transmissão)
// ==========================================
interface BroadcastViewProps {
  clients: Client[];
  onAddLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function BroadcastView({ clients, onAddLog }: BroadcastViewProps) {
  const [messages, setMessages] = useState<string>('Olá {nome}, temos novidades imperdíveis para você hoje! Confirma o recebimento?');
  const [targetSex, setTargetSex] = useState<'all' | 'lead' | 'customer'>('all');
  const [sentCampaigns, setSentCampaigns] = useState([
    { id: '1', title: 'Novidades de Junho', date: '2026-06-05', sentCount: 45, status: 'completed' },
    { id: '2', title: 'Lembrete de Cobrança', date: '2026-05-28', sentCount: 12, status: 'completed' }
  ]);
  const [newCampaignTitle, setNewCampaignTitle] = useState('Campanha Relâmpago Luanda');
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleLaunchCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messages.trim()) return;

    setIsSending(true);
    setProgress(0);
    onAddLog({
      actor: "Disparo em Massa",
      action: `Iniciando campanha "${newCampaignTitle}" enviando para contactos segmentados`,
      status: "info"
    });

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSending(false);
          setSentCampaigns([
            { id: Date.now().toString(), title: newCampaignTitle, date: new Date().toISOString().slice(0, 10), sentCount: clients.length || 10, status: 'completed' },
            ...sentCampaigns
          ]);
          onAddLog({
            actor: "Disparo em Massa",
            action: `Campanha "${newCampaignTitle}" disparada para todos os destinatários com sucesso`,
            status: "success"
          });
          return 100;
        }
        return prev + 20;
      });
    }, 450);
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div>
        <h3 className="font-display font-black text-slate-800 text-lg leading-tight flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#00a884]" /> Módulo de Transmissão em Massa
        </h3>
        <p className="text-slate-400 text-xs">Crie disparos simultâneos de campanhas com alto engajamento no WhatsApp sem risco de bloqueio.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Campaign Composer */}
        <form onSubmit={handleLaunchCampaign} className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Compositor de Disparos</h4>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-650">Identificação da Campanha</label>
            <input 
              type="text" 
              required
              value={newCampaignTitle}
              onChange={(e) => setNewCampaignTitle(e.target.value)}
              placeholder="Ex: Oferta de Sapatos Ginga"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-650">Enviar para Segmentação</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTargetSex('all')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
                  targetSex === 'all' ? 'border-[#00a884] bg-emerald-50/50 text-[#00a884]' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                }`}
              >
                Todos ({clients.length})
              </button>
              <button
                type="button"
                onClick={() => setTargetSex('lead')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
                  targetSex === 'lead' ? 'border-[#00a884] bg-emerald-50/50 text-[#00a884]' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                }`}
              >
                Apenas Leads
              </button>
              <button
                type="button"
                onClick={() => setTargetSex('customer')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
                  targetSex === 'customer' ? 'border-[#00a884] bg-emerald-50/50 text-[#00a884]' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                }`}
              >
                Apenas Clientes
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-650">Mensagem do Disparador</label>
              <span className="text-[10px] text-slate-400">Use <strong className="font-semibold select-all">{`{nome}`}</strong> para personalizar</span>
            </div>
            <textarea 
              rows={4}
              value={messages}
              onChange={(e) => setMessages(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:bg-white leading-relaxed"
              placeholder="Olá {nome}, como está?..."
            />
          </div>

          {isSending ? (
            <div className="bg-slate-55 bg-slate-50 p-3.5 border border-slate-200 rounded-xl space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Disparando mensagens...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div 
                  className="bg-[#00a884] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full bg-[#00a884] hover:bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow flex items-center justify-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Disparar Campanha de Transmissão
            </button>
          )}
        </form>

        {/* Right Side: Log of Campaigns */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Histórico de Disparos</h4>
          <div className="space-y-3">
            {sentCampaigns.map((c) => (
              <div key={c.id} className="border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-800">{c.title}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Disparado em: {c.date}</p>
                </div>
                <div className="text-right">
                  <span className="bg-emerald-50 text-[#00a884] px-2 py-0.5 rounded text-[10px] font-bold">✓ Concluído</span>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{c.sentCount} Envios</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. AUDIENCE VIEW (Audiência)
// ==========================================
interface AudienceViewProps {
  clients: Client[];
  onNavigateTab: (tab: string, clientId: string) => void;
}

export function AudienceView({ clients, onNavigateTab }: AudienceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-black text-slate-800 text-lg leading-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00a884]" /> Lista Unificada de Audiência
          </h3>
          <p className="text-slate-400 text-xs">Acompanhe todos os contatos que já interagiram com o seu WhatsApp ou robô de agendamentos.</p>
        </div>

        {/* Search header bar */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar contacto..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans shadow-3xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 hover:border-slate-350 transition p-4 rounded-2xl shadow-3xs flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-xs uppercase text-slate-650 shrink-0 select-none">
                  {c.name.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-[#0f172a] text-xs truncate leading-tight">{c.name}</h4>
                  <span className="text-[10.5px] font-mono text-slate-400 block mt-0.5">+244 {c.phone}</span>
                </div>
              </div>

              {/* Tags profile aligned */}
              <div className="flex flex-wrap gap-1">
                {c.tags.map(t => (
                  <span key={t} className="text-[9.5px] bg-[#f4fbf9] text-[#00a884] font-bold px-2 py-0.2 rounded-full">
                    {t}
                  </span>
                ))}
                <span className="text-[9.5px] bg-slate-100 text-slate-550 px-2 py-0.2 rounded-full capitalize">
                  {c.stage}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-50 pt-2 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono">Último contato: {new Date(c.lastContactAt).toLocaleDateString()}</span>
              
              <button
                onClick={() => onNavigateTab('chat', c.id)}
                className="bg-emerald-50 hover:bg-emerald-100 text-[#00a884] font-bold text-[10.5px] px-3 py-1.5 rounded-lg select-none transition cursor-pointer"
              >
                Conversar →
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400 text-xs">
            Nenhum contacto encontrado para a pesquisa.
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 3. GROUPS VIEW (Gerente de grupo)
// ==========================================
interface GroupsViewProps {
  onAddLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function GroupsView({ onAddLog }: GroupsViewProps) {
  const [groups, setGroups] = useState([
    { id: 'g1', name: 'Clientes Ginga Fashion ✨', members: 142, welcomes: true, antilink: true },
    { id: 'g2', name: 'Alunos Luanda Academia', members: 89, welcomes: true, antilink: false },
    { id: 'g3', name: 'Leads Revenda ZapAngola', members: 210, welcomes: false, antilink: true }
  ]);
  const [newGroupName, setNewGroupName] = useState('');

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const item = {
      id: Date.now().toString(),
      name: newGroupName.trim(),
      members: 1,
      welcomes: true,
      antilink: false
    };

    setGroups([...groups, item]);
    setNewGroupName('');
    onAddLog({
      actor: "Gerente de Grupos",
      action: `Grupo de WhatsApp "${item.name}" adicionado à lista de moderação virtual`,
      status: "success"
    });
  };

  const toggleSwitch = (id: string, field: 'welcomes' | 'antilink') => {
    setGroups(groups.map(g => {
      if (g.id === id) {
        return { ...g, [field]: !g[field] };
      }
      return g;
    }));
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div>
        <h3 className="font-display font-black text-slate-800 text-lg leading-tight flex items-center gap-2">
          <UsersRound className="w-5 h-5 text-[#00a884]" /> Moderação e Gerência de Grupos
        </h3>
        <p className="text-slate-400 text-xs">Acompanhe seus grupos de relacionamento e ative regras de envio autônomo de boas vindas e proibição de links.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Composer */}
        <div className="lg:col-span-5 bg-white border border-slate-200/95 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Sincronizar Novo Grupo</h4>
          
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-655 block">Nome Exato do Grupo no WhatsApp</label>
              <input 
                type="text" 
                required
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Ex Ginga VIPs Luanda"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:bg-white"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-[#00a884] hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs cursor-pointer shadow-xs"
            >
              Monitorar Grupo
            </button>
          </form>
        </div>

        {/* List of active columns */}
        <div className="lg:col-span-7 bg-white border border-slate-200/95 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Grupos Sob Moderação Automática</h4>
          
          <div className="space-y-3.5">
            {groups.map((g) => (
              <div key={g.id} className="border border-slate-100 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    {g.name}
                  </h5>
                  <div className="flex gap-2.5 text-[10px] text-slate-450 font-mono font-semibold">
                    <span>{g.members} Integrantes</span>
                    <span className="text-[#00a884]">• Conectado</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Anti link toggle */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 font-mono">Anti-Link</span>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={g.antilink} 
                        onChange={() => toggleSwitch(g.id, 'antilink')}
                        className="sr-only peer" 
                      />
                      <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-35 after:w-3.5 after:transition-all peer-checked:bg-[#00a884]"></div>
                    </label>
                  </div>

                  {/* Anti wel toggle */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 font-mono">Mensagem de Boas-Vindas</span>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={g.welcomes} 
                        onChange={() => toggleSwitch(g.id, 'welcomes')}
                        className="sr-only peer" 
                      />
                      <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-35 after:w-3.5 after:transition-all peer-checked:bg-[#00a884]"></div>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. AUTOMATION VIEW (Automação)
// ==========================================
interface AutomationViewProps {
  onAddLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function AutomationView({ onAddLog }: AutomationViewProps) {
  const [routines, setRoutines] = useState([
    { id: 'r1', trigger: 'comprar', response: 'Perfeito! Para comprar aceda ao catálogo no topo ou transborde para atendimento humano digitando "suporte".', active: true },
    { id: 'r2', trigger: 'endereco', response: 'Nossa loja de vestuário fica em Talatona, ao lado do Centro de Convenções de Luanda.', active: true },
    { id: 'r3', trigger: 'horario', response: 'Damos expediente de Segunda a Sexta das 8h às 18h e Sábados das 9h às 13h.', active: false }
  ]);
  const [newTrigger, setNewTrigger] = useState('');
  const [newResponse, setNewResponse] = useState('');

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.trim() || !newResponse.trim()) return;

    const item = {
      id: Date.now().toString(),
      trigger: newTrigger.trim().toLowerCase(),
      response: newResponse.trim(),
      active: true
    };

    setRoutines([...routines, item]);
    setNewTrigger('');
    setNewResponse('');
    onAddLog({
      actor: "Motor de Regras",
      action: `Regra de palavra chave ativa: ao digitar "${item.trigger}", robô replica automaticamente`,
      status: "success"
    });
  };

  const toggleRoutine = (id: string) => {
    setRoutines(routines.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const deleteRoutine = (id: string) => {
    setRoutines(routines.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      <div>
        <h3 className="font-display font-black text-slate-800 text-lg leading-tight flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#00a884]" /> Regras de Automação de WhatsApp
        </h3>
        <p className="text-slate-400 text-xs">Configure disparadores por palavras-chave para o bot responder fora de hora ou encaminhar para a equipe humana.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Creator */}
        <form onSubmit={handleAddRoutine} className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Criar Regra de Disparo</h4>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-655 block">Se o usuário enviar a palavra (gatilho)</label>
            <input 
              type="text" 
              required
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              placeholder="Ex: precario, morada"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-655 block">Responder com o Texto</label>
            <textarea 
              rows={3}
              required
              value={newResponse}
              onChange={(e) => setNewResponse(e.target.value)}
              placeholder="Ex: Nossos preços variam..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:bg-white leading-relaxed"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-[#00a884] hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs cursor-pointer shadow-sm"
          >
            Ativar Automação
          </button>
        </form>

        {/* Existing automations */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-3xs">
          <h4 className="text-[13px] font-bold text-slate-800 font-mono uppercase tracking-wider border-b border-slate-50 pb-3">Regras de Palavras-Chave Disponíveis</h4>
          
          <div className="space-y-3">
            {routines.map((r) => (
              <div key={r.id} className="border border-slate-100 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Se contém: "{r.trigger}"
                  </span>
                  <p className="text-xs text-slate-500 leading-relaxed pt-1.5">{r.response}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={r.active} 
                      onChange={() => toggleRoutine(r.id)}
                      className="sr-only peer" 
                    />
                    <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-35 after:w-3.5 after:transition-all peer-checked:bg-[#00a884]"></div>
                  </label>

                  <button 
                    onClick={() => deleteRoutine(r.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
