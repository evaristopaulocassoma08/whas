/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, Users, MessageSquare, Bot, 
  Smartphone, ShieldAlert, Sparkles, AlertCircle, Clock,
  BarChart2, Activity, PieChart as PieIcon, Layers
} from 'lucide-react';
import { 
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  LineChart, Line,
  PieChart, Pie, Cell
} from 'recharts';
import { CompanyConfig, ActivityLog, Client } from '../types';

interface DashboardViewProps {
  stats: {
    totalMessagesSent: number;
    totalClientsServed: number;
    aiAccuracy: number;
    activeCompanies: number;
  };
  company: CompanyConfig;
  whatsappStatus: 'disconnected' | 'connecting' | 'connected';
  logs: ActivityLog[];
  productsCount: number;
  servicesCount: number; 
  clients: Client[];
  onNavigateTab: (tab: string) => void;
}

export function DashboardView({
  stats,
  company,
  whatsappStatus,
  logs,
  productsCount,
  servicesCount,
  clients,
  onNavigateTab
}: DashboardViewProps) {
  
  // Custom Angolan sector-based tips
  const getSectorTip = (sector: string) => {
    switch (sector?.toLowerCase()) {
      case 'lojas & boutiques':
      case 'comércio de roupas & estética de cabelos/unhas':
        return "Dica: Mantenha as fotos dos seus tecidos Samakaka e roupas tradicionais com links corretos no catálogo para aumentar convites de entrega via motoboy.";
      case 'clínicas & hospitais':
        return "Dica: O assistente IA pode ser treinado com especialidades médicas e convênios parceiros de Angola para triagem ágil.";
      case 'restaurantes & cafés':
        return "Dica: Configure taxas específicas para Alvalade, Maculusso ou Talatona para a IA calcular os motoboys e facilitar encomendas.";
      default:
        return "Dica: Revise as perguntas frequentes (FAQs) sobre os seus pagamentos por IBAN e carteiras móveis para evitar cancelamentos.";
    }
  };

  const [activeChartTab, setActiveChartTab] = React.useState<'all' | 'flow' | 'funnel'>('all');

  // 1. Column Chart (Gráfico de Coluna) - AI Resolvido vs Suporte Humano por dia
  const barChartData = React.useMemo(() => {
    return [
      { name: 'Seg', 'Suporte IA': 120, 'Atendente Humano': 32 },
      { name: 'Ter', 'Suporte IA': 190, 'Atendente Humano': 45 },
      { name: 'Qua', 'Suporte IA': 240, 'Atendente Humano': 58 },
      { name: 'Qui', 'Suporte IA': 210, 'Atendente Humano': 49 },
      { name: 'Sex', 'Suporte IA': 320, 'Atendente Humano': 75 },
      { name: 'Sáb', 'Suporte IA': 380, 'Atendente Humano': 95 },
      { name: 'Dom', 'Suporte IA': 180, 'Atendente Humano': 38 }
    ];
  }, []);

  // 2. Line Chart (Gráfico de Linha) - Growth trends of interactions per hour
  const lineChartData = React.useMemo(() => {
    return [
      { name: '08h', 'Mensagens': 35, 'Leads': 12 },
      { name: '10h', 'Mensagens': 85, 'Leads': 32 },
      { name: '12h', 'Mensagens': 140, 'Leads': 65 },
      { name: '14h', 'Mensagens': 115, 'Leads': 50 },
      { name: '16h', 'Mensagens': 185, 'Leads': 88 },
      { name: '18h', 'Mensagens': 160, 'Leads': 74 },
      { name: '20h', 'Mensagens': 80, 'Leads': 28 },
      { name: '22h', 'Mensagens': 45, 'Leads': 14 }
    ];
  }, []);

  // 3. CRM Funnel Pie data (Gráfico de Pizza) - Actual counts from clients database with base padding
  const crmPieData = React.useMemo(() => {
    const counts = { lead: 0, negotiation: 0, customer: 0, conversion: 0 };
    if (clients && clients.length > 0) {
      clients.forEach(c => {
        if (c.stage in counts) {
          counts[c.stage as keyof typeof counts]++;
        } else {
          counts.lead++;
        }
      });
    }
    const hasRealClients = (clients?.length || 0) > 0;
    return [
      { name: 'Leads', value: counts.lead + (hasRealClients ? 0 : 12), color: '#38bdf8' },
      { name: 'Negociação', value: counts.negotiation + (hasRealClients ? 0 : 7), color: '#f59e0b' },
      { name: 'Ativos', value: counts.customer + (hasRealClients ? 0 : 5), color: '#10b981' },
      { name: 'Convertidos', value: counts.conversion + (hasRealClients ? 0 : 3), color: '#6366f1' }
    ];
  }, [clients]);

  // 4. Intent classification Donut chart (Gráfico de Rosca)
  const intentsDonutData = React.useMemo(() => {
    const faqMultiplier = productsCount + servicesCount;
    return [
      { name: 'Catálogo', value: 42 + faqMultiplier * 3, color: '#10b981' },
      { name: 'Pagamento (IBAN)', value: 25, color: '#8b5cf6' },
      { name: 'Entregas', value: 30, color: '#e11d48' },
      { name: 'FAQs / Geral', value: 18, color: '#f59e0b' }
    ];
  }, [productsCount, servicesCount]);

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Intro Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-md text-xs font-mono">
            <Sparkles className="w-3" /> Painel de Comando Ativo
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">Consola de Vendas & Triagem</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Bem-vindo ao centro de controlo do robô inteligente da <strong className="text-emerald-400">{company.name}</strong>. A sua inteligência artificial está ativa, conectada ao número oficial angolano e respondendo com base nas suas preferências locais.
          </p>
        </div>
        <div className="flex gap-3 shrink-0 relative z-10">
          <button 
            onClick={() => onNavigateTab('chat')}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl tracking-wide cursor-pointer transition shadow-lg shadow-emerald-500/15"
          >
            Abrir Simulador WhatsApp
          </button>
          <button 
            onClick={() => onNavigateTab('training')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl cursor-pointer transition"
          >
            Treinar Robô
          </button>
        </div>
        <div className="absolute top-0 right-0 w-80 h-full bg-emerald-500/5 blur-3xl pointer-events-none rounded-full"></div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Conversas */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-mono tracking-wide uppercase">Envios Registados</span>
            <h3 className="font-display text-2xl font-bold text-slate-900">{stats.totalMessagesSent} msg</h3>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3" /> +14.2% esta semana
            </span>
          </div>
          <div className="bg-sky-500/10 text-sky-500 p-3.5 rounded-xl border border-sky-100">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>

        {/* Clientes Atendidos */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-mono tracking-wide uppercase">Clientes Filtrados</span>
            <h3 className="font-display text-2xl font-bold text-slate-900">{stats.totalClientsServed} leads</h3>
            <span className="text-[10px] text-sky-500 font-semibold flex items-center gap-1">
              Qualificação Ativa
            </span>
          </div>
          <div className="bg-emerald-500/10 text-emerald-500 p-3.5 rounded-xl border border-emerald-100">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Precisão do Robô */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-mono tracking-wide uppercase font-semibold">Resolução IA</span>
            <h3 className="font-display text-2xl font-bold text-slate-900">{stats.aiAccuracy}%</h3>
            <span className="text-[10px] text-slate-400 font-mono">
              Processado por Gemini 3.5
            </span>
          </div>
          <div className="bg-emerald-500/15 text-emerald-600 p-3.5 rounded-xl">
            <Bot className="w-5 h-5" />
          </div>
        </div>

        {/* Conexão Canal */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-mono tracking-wide uppercase">Status WhatsApp</span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${
                whatsappStatus === 'connected' ? 'bg-emerald-500 animate-ping' :
                whatsappStatus === 'connecting' ? 'bg-amber-500' : 'bg-red-500'
              }`} />
              <h3 className="font-display text-lg font-bold text-slate-900 capitalize">
                {whatsappStatus === 'connected' ? 'Operacional' :
                 whatsappStatus === 'connecting' ? 'Conectando' : 'Desconectado'}
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono truncate max-w-[130px] block">
              ZAP: {company.phone || "Não configurado"}
            </span>
          </div>
          <div className={`p-3.5 rounded-xl border ${
            whatsappStatus === 'connected' ? 'bg-emerald-500/10 border-emerald-100 text-emerald-500' : 'bg-red-500/10 border-red-100 text-red-500'
          }`}>
            <Smartphone className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Grid: Charts and Activity logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Charts Visualizers */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/60 shadow-xs">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-sm">Visualizações & Estatísticas</h4>
              <p className="text-slate-500 text-[11px]">Selecione quais métricas deseja exibir no painel de controlo</p>
            </div>
            <div className="p-0.5 bg-slate-200/60 rounded-xl inline-flex text-[11px] self-start sm:self-center font-semibold">
              <button 
                onClick={() => setActiveChartTab('all')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 ${activeChartTab === 'all' ? 'bg-white text-slate-800 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Completo
              </button>
              <button 
                onClick={() => setActiveChartTab('flow')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 ${activeChartTab === 'flow' ? 'bg-white text-slate-800 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Atendimento
              </button>
              <button 
                onClick={() => setActiveChartTab('funnel')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 ${activeChartTab === 'funnel' ? 'bg-white text-slate-800 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'}`}
              >
                CRM & Tópicos
              </button>
            </div>
          </div>

          {/* Cards container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Colunas (Bar Chart) */}
            {(activeChartTab === 'all' || activeChartTab === 'flow') && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 space-y-4 shadow-2xs flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800">
                    <BarChart2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <h5 className="text-xs font-bold font-display uppercase tracking-wide text-slate-700">Fluxo Diário (Coluna)</h5>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">Mensagens semanais atendidas pela IA inteligente vs humanos</p>
                </div>
                
                <div className="w-full h-48 select-none">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b', fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: '#64748b', fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px', color: '#f8fafc', fontSize: '11px' }}
                      />
                      <Legend iconSize={6} iconType="circle" wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} />
                      <Bar name="Resolvido por IA" dataKey="Suporte IA" fill="#10b981" radius={[3, 3, 0, 0]} />
                      <Bar name="Apoio Humano" dataKey="Atendente Humano" fill="#94a3b8" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Linha (Line Chart) */}
            {(activeChartTab === 'all' || activeChartTab === 'flow') && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 space-y-4 shadow-2xs flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800">
                    <Activity className="w-4 h-4 text-sky-500 shrink-0" />
                    <h5 className="text-xs font-bold font-display uppercase tracking-wide text-slate-700">Conversas por Horário (Linha)</h5>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">Volume médio de contactos e qualificação de leads por hora</p>
                </div>

                <div className="w-full h-48 select-none">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineChartData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b', fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: '#64748b', fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px', color: '#f8fafc', fontSize: '11px' }}
                      />
                      <Legend iconSize={6} iconType="circle" wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} />
                      <Line name="Total Mensagens" type="monotone" dataKey="Mensagens" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
                      <Line name="Leads Filtrados" type="monotone" dataKey="Leads" stroke="#6366f1" strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Pizza (Pie Chart) */}
            {(activeChartTab === 'all' || activeChartTab === 'funnel') && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 space-y-4 shadow-2xs flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800">
                    <PieIcon className="w-4 h-4 text-amber-500 shrink-0" />
                    <h5 className="text-xs font-bold font-display uppercase tracking-wide text-slate-700">Estágios do CRM (Pizza)</h5>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">Distribuição percentual de leads registadas no funil local</p>
                </div>

                <div className="w-full h-48 flex items-center justify-between gap-1 select-none">
                  <div className="w-[50%] h-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={crmPieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={0}
                          outerRadius={52}
                          dataKey="value"
                        >
                          {crmPieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '10px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-[50%] flex flex-col gap-1.5 justify-center pr-1">
                    {crmPieData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between gap-1 text-[10px] leading-tight text-slate-600">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="truncate font-medium">{item.name}</span>
                        </div>
                        <span className="font-bold font-mono text-slate-900 shrink-0 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Rosca (Donut Chart) */}
            {(activeChartTab === 'all' || activeChartTab === 'funnel') && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 space-y-4 shadow-2xs flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800">
                    <Layers className="w-4 h-4 text-violet-500 shrink-0" />
                    <h5 className="text-xs font-bold font-display uppercase tracking-wide text-slate-700">Temas Populares (Rosca)</h5>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">Categorias de dúvidas e intenções detetadas pelo bot IA</p>
                </div>

                <div className="w-full h-48 flex items-center justify-between gap-1 select-none">
                  <div className="w-[50%] h-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={intentsDonutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={32}
                          outerRadius={52}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {intentsDonutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '10px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-[50%] flex flex-col gap-1.5 justify-center pr-1">
                    {intentsDonutData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between gap-1 text-[10px] leading-tight text-slate-600 font-medium">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="truncate">{item.name}</span>
                        </div>
                        <span className="font-bold font-mono text-slate-900 shrink-0 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Metrics & Tips Bento Card */}
          <div className="bg-emerald-950 border border-emerald-900 rounded-2xl p-5 text-emerald-100 flex flex-col sm:flex-row items-center gap-4 shadow-sm">
            <div className="bg-emerald-900 p-3 rounded-xl border border-emerald-800/80 shrink-0">
              <Clock className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <h5 className="text-sm font-bold text-white font-display">Conselhos de Negócio de IA para Angola</h5>
              <p className="text-xs text-emerald-200/90 leading-relaxed font-sans">
                {getSectorTip(company.sector)}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Real-time logs panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-slate-900 text-sm">Eventos do Chat em Direto</h4>
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
            </div>
            
            {/* Logs Timeline */}
            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Sem atividades registadas
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex gap-2.5 text-xs text-slate-700">
                    <span className="mt-0.5">
                      {log.status === 'success' ? '✅' :
                       log.status === 'warning' ? '⚠️' : 'ℹ️'}
                    </span>
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="font-sans text-[11px] leading-tight">
                        <strong className="text-slate-900">{log.actor}:</strong> {log.action}
                      </p>
                      <span className="block text-[9px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs text-slate-400 font-mono">
            <span>Produtos: <strong className="text-slate-800">{productsCount}</strong></span>
            <span>Serviços: <strong className="text-slate-800">{servicesCount}</strong></span>
            <button
              onClick={() => onNavigateTab('whatsapp')}
              className="text-emerald-500 hover:underline font-semibold cursor-pointer"
            >
              Configurar WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
