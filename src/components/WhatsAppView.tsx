/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  CheckCircle, 
  RefreshCw, 
  QrCode, 
  AlertTriangle, 
  Play, 
  HelpCircle, 
  Bot, 
  Scan, 
  MoreVertical, 
  Plus, 
  Trash2, 
  MessageSquare,
  X,
  Workflow,
  MousePointerClick,
  Terminal,
  Server,
  Key,
  Database,
  Info,
  ExternalLink,
  ChevronDown,
  Check
} from 'lucide-react';
import { WhatsAppConnection, ActivityLog } from '../types';

interface WhatsAppViewProps {
  connection: WhatsAppConnection;
  onUpdateConnection: (updated: Partial<WhatsAppConnection>) => void;
  onAddLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

interface SimulatedDevice {
  id: string;
  name: string;
  phone: string;
  status: 'connected' | 'disconnected' | 'pairing';
  isDefault: boolean;
  type: 'baileys' | 'pairing_code' | 'cloud_api';
  timestamp: string;
  isAiResponderActive: boolean;
  responderMode: 'ai' | 'n8n' | 'human';
  token?: string;
  phoneId?: string;
}

export function WhatsAppView({
  connection,
  onUpdateConnection,
  onAddLog
}: WhatsAppViewProps) {
  
  // Simulated device list synced with parent states and localStorage
  const [devices, setDevices] = useState<SimulatedDevice[]>(() => {
    const saved = localStorage.getItem('zapangola_devices');
    const initialDevicesFromSaved = saved ? JSON.parse(saved) : [];
    
    const mainPhone = connection.phoneNumber || '931999888';
    const mainName = connection.deviceName || 'WhatsApp Business API - Servidor Principal Luanda_01';
    
    // Check if the primary default connection is represented
    const hasDefault = initialDevicesFromSaved.some((d: any) => d.isDefault);
    if (!hasDefault) {
      return [
        {
          id: 'dev-primary',
          name: mainName,
          phone: mainPhone,
          status: 'connected',
          isDefault: true,
          type: 'cloud_api',
          timestamp: '10/06/26 12:00',
          isAiResponderActive: connection.isAiResponderActive !== false,
          responderMode: connection.responderMode || 'ai'
        },
        ...initialDevicesFromSaved
      ];
    }
    return initialDevicesFromSaved;
  });

  // Modal pairings control states
  const [showAddModal, setShowAddModal] = useState(false);
  const [connectionType, setConnectionType] = useState<'baileys' | 'pairing_code' | 'cloud_api'>('baileys');
  const [pairingCode, setPairingCode] = useState('');
  
  // Form fields
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDevicePhone, setNewDevicePhone] = useState('');
  
  // Meta Cloud API Fields
  const [phoneId, setPhoneId] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [webhookToken, setWebhookToken] = useState('ginga_secure_token');

  const [pairingStep, setPairingStep] = useState<0 | 1 | 2 | 3>(0);
  const [autoPairCountdown, setAutoPairCountdown] = useState(4);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  // Write devices updates to localStorage
  useEffect(() => {
    localStorage.setItem('zapangola_devices', JSON.stringify(devices));
  }, [devices]);

  // Sync devices if connection settings change from parent database
  useEffect(() => {
    setDevices(prev => prev.map(d => {
      if (d.isDefault) {
        return {
          ...d,
          name: connection.deviceName || d.name,
          phone: connection.phoneNumber || d.phone,
          isAiResponderActive: connection.isAiResponderActive !== false,
          responderMode: connection.responderMode || 'ai',
          status: connection.status === 'connected' ? 'connected' : 'disconnected'
        };
      }
      return d;
    }));
  }, [connection]);

  // Helper generator for WhatsApp companion linking codes
  const generateRandomPairingCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let part1 = '';
    let part2 = '';
    for (let i = 0; i < 4; i++) {
      part1 += chars.charAt(Math.floor(Math.random() * chars.length));
      part2 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${part1}-${part2}`;
  };

  // Auto-scanning simulation countdown state for Baileys or pairing code
  useEffect(() => {
    if (pairingStep !== 2 || (connectionType !== 'baileys' && connectionType !== 'pairing_code')) {
      setAutoPairCountdown(4);
      return;
    }

    const timer = setInterval(() => {
      setAutoPairCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [pairingStep, connectionType]);

  // Handle when countdown reaches zero
  useEffect(() => {
    if (pairingStep === 2 && (connectionType === 'baileys' || connectionType === 'pairing_code') && autoPairCountdown === 0) {
      handleConfirmPairing();
    }
  }, [autoPairCountdown, pairingStep, connectionType]);

  const handleOpenAddModal = () => {
    setNewDeviceName('');
    setNewDevicePhone('9' + Math.floor(10000000 + Math.random() * 90000000));
    setPhoneId('');
    setAccessToken('');
    setConnectionType('baileys');
    setPairingStep(0);
    setShowAddModal(true);
  };

  const handleStartPairing = (e: React.FormEvent) => {
    e.preventDefault();
    
    let cleaned = newDevicePhone.replace(/\D/g, '');
    if (cleaned.startsWith('244')) {
      cleaned = cleaned.slice(3);
    }

    if (!newDeviceName.trim() || cleaned.length < 9) {
      alert("Por favor, introduza um nome para o canal e um número válido angolano (mínimo 9 dígitos).");
      return;
    }

    setNewDevicePhone(cleaned);
    setPairingStep(1);

    if (connectionType === 'baileys') {
      onAddLog({
        actor: "Service Engine",
        action: `Gerando chaves de pareamento Baileys (não oficial) para dispositivo "${newDeviceName}"`,
        status: "info"
      });

      setTimeout(() => {
        setPairingStep(2);
        onAddLog({
          actor: "Baileys API",
          action: `QR Code gerado para o telemóvel +244 ${cleaned}. Aguardando leitura no smartphone...`,
          status: "info"
        });
      }, 1200);
    } else if (connectionType === 'pairing_code') {
      onAddLog({
        actor: "Service Engine",
        action: `Iniciando pareamento via número de telefone para +244 ${cleaned}...`,
        status: "info"
      });

      const pCode = generateRandomPairingCode();
      setPairingCode(pCode);

      setTimeout(() => {
        setPairingStep(2);
        onAddLog({
          actor: "Baileys API",
          action: `Código de Pareamento gerado: ${pCode}. Digite no seu WhatsApp.`,
          status: "info"
        });
      }, 1200);
    } else {
      // Cloud API sequence simulation
      onAddLog({
        actor: "Meta API Engine",
        action: `Verificando credenciais do WhatsApp Cloud API para o Phone ID: ${phoneId}`,
        status: "info"
      });

      setTimeout(() => {
        onAddLog({
          actor: "Meta Webhook Handshake",
          action: `Handshake do Webhook aceito! Código de verificação batendo com: "${webhookToken}"`,
          status: "success"
        });
        handleConfirmPairing();
      }, 1500);
    }
  };

  const handleConfirmPairing = () => {
    const freshId = 'dev-' + Date.now();
    const newDev: SimulatedDevice = {
      id: freshId,
      name: newDeviceName.trim(),
      phone: newDevicePhone,
      status: 'connected',
      isDefault: false,
      type: connectionType,
      timestamp: new Date().toLocaleString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(',', ''),
      isAiResponderActive: true,
      responderMode: 'ai',
      token: connectionType === 'cloud_api' ? accessToken : undefined,
      phoneId: connectionType === 'cloud_api' ? phoneId : undefined
    };

    setDevices(prev => [...prev.filter(d => d.id !== freshId), newDev]);
    
    // Set to step 3 success screen instead of closing
    setPairingStep(3);
    
    // Update central state
    onUpdateConnection({
      status: 'connected',
      deviceName: newDeviceName.trim(),
      phoneNumber: newDevicePhone,
      connectedAt: new Date().toISOString(),
      isAiResponderActive: true,
      responderMode: 'ai'
    });

    const isCloud = connectionType === 'cloud_api';
    const isPairingCode = connectionType === 'pairing_code';
    onAddLog({
      actor: isCloud ? "Meta Cloud Realtime" : isPairingCode ? "Sistema Pareamento" : "Sistema Baileys",
      action: isCloud 
        ? `Canal oficial Meta [+244 ${newDevicePhone}] ativado com sucesso usando Webhook Cloud API!`
        : isPairingCode
          ? `Telemóvel [+244 ${newDevicePhone}] pareado por código com sucesso via emulador Baileys!`
          : `Linha móvel [+244 ${newDevicePhone}] conectada com sucesso via emulação Baileys! (QR Code Escaneado)`,
      status: "success"
    });
  };

  const handleSetResponderMode = (id: string, nextMode: 'ai' | 'n8n' | 'human') => {
    const d = devices.find(x => x.id === id);
    if (!d) return;

    // Trigger parent state synchronization for default/active connection
    onUpdateConnection({
      responderMode: nextMode,
      isAiResponderActive: nextMode === 'ai'
    });
    
    let label = "Inteligência Artificial (Megan)";
    let logStatus: 'success' | 'info' | 'warning' = "success";
    
    if (nextMode === 'n8n') {
      label = "Fluxo Automatizado n8n";
      logStatus = "info";
    } else if (nextMode === 'human') {
      label = "Manual (Fila Kanban / Humano)";
      logStatus = "warning";
    }

    onAddLog({
      actor: "Atendimento Config",
      action: `Motor de Respostas de "${d.name}" configurado para [${label}]`,
      status: logStatus
    });

    setDevices(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          responderMode: nextMode,
          isAiResponderActive: nextMode === 'ai'
        };
      }
      return item;
    }));
  };

  const handleDeleteDevice = (id: string, name: string) => {
    if (confirm(`Pretende remover e desconectar a linha de "${name}"?`)) {
      setDevices(devices.filter(d => d.id !== id));
      onAddLog({
        actor: "Sistema",
        action: `Linha de "${name}" desconectada e expurgada com sucesso`,
        status: "warning"
      });
    }
  };

  const faqs = [
    {
      q: "Qual é a diferença real entre o método Baileys e o WhatsApp Cloud API?",
      a: "O Baileys realiza uma emulação em Node.js parecida com o WhatsApp Web tradicional, gerando um QR Code no site para você simplesmente escanear. Não requer taxas da Meta, mas tem risco de block caso envie spam agressivo em Luanda. Já o Cloud API é o canal Oficial da Meta, onde se usa um número limpo, configura-se token e ID permanente das configurações de programador da Meta. Nele não há QR Code no site e você escala e envia mensagens oficiais com estabilidade de 100% de webhook."
    },
    {
      q: "O que acontece se meu telemóvel descarregar a bateria em Luanda usando Baileys?",
      a: "O Baileys mantém a conexão através de sessões salvas no diretório `/sessions` da nossa infraestrutura. Se o telefone descarregar temporariamente, o assistente pode sofrer atrasos ou ficar temporariamente em pausa. No modelo Cloud API oficial, o bot fica 100% ativo mesmo com o telefone permanentemente desligado ou sem bateria."
    },
    {
      q: "Como o n8n ou a Megan IA sabem quem deve responder as mensagens?",
      a: "Através da chave 'responderMode' definida no painel. Selecionando 'IA Megan', o sistema usa o modelo Gemini com o treino inserido de forma automática. Ao selecionar 'Fluxo n8n', ele segue a árvore lógica construída no Canvas. Com o modo 'Manual', as automações desligam para que a sua equipa tome o controle pelo Kanban."
    }
  ];

  return (
    <div className="space-y-6 text-left animate-fade-in" id="whatsapp-multi-connections">
      
      {/* Overview header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h4 className="font-display font-black text-slate-900 text-lg tracking-tight uppercase">Canais de WhatsApp em Atividade</h4>
          <p className="text-slate-400 text-xs mt-0.5">Associe novos números de Luanda ao sistema usando Baileys (QR Code) ou Cloud API (Oficial), e configure os roteadores inteligentes.</p>
        </div>

        {/* Informative summary badges */}
        <div className="flex items-center gap-2">
          <div className="bg-emerald-50 text-[#00c09d] border border-emerald-100/50 py-1.5 px-3 rounded-xl text-[10.5px] font-bold flex items-center gap-1.5 select-none">
            <span className="w-1.8 h-1.8 rounded-full bg-[#00c09d] animate-ping" />
            <span>Servidor Central Rodando: On-demand</span>
          </div>
          <div className="bg-indigo-50 text-indigo-500 border border-indigo-100/50 py-1.5 px-3 rounded-xl text-[10.5px] font-bold flex items-center gap-1.5 select-none animate-pulse">
            <span>Websockets Baileys: Monitoramento Ativo</span>
          </div>
        </div>
      </div>

      {/* 🚀 Visual Informative Banner explaining SaaS Architectures (Baileys vs API) */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-slate-200 p-5 rounded-3xl border border-slate-800 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-8 opacity-5 text-[#00c09d] pointer-events-none">
          <Server className="w-56 h-56" />
        </div>

        <div className="relative max-w-2xl space-y-3.5">
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-[#00c09d] border border-[#00c09d]/30 px-2.5 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-widest leading-none">
            <Terminal className="w-3.5 h-3.5" /> Arquiteturas Reais de WhatsApp Integrado
          </div>

          <h5 className="font-display font-black text-white text-md tracking-tight leading-snug">
            Emulação Baileys Node vs. Cloud API Oficial da Meta
          </h5>

          <p className="text-xs text-slate-350 leading-relaxed font-sans">
            Compreendemos que para montar um SaaS comercial de sucesso em Angola, existem dois caminhos estruturais válidos. Desenvolvemos esta ferramenta para responder eficientemente a ambos:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1.5 text-xs text-slate-300">
            <div className="space-y-1 bg-slate-850/40 p-3 rounded-2xl border border-slate-800">
              <span className="font-black text-white text-[11px] block text-[#00c09d]">🟢 Baileys QR-Code Engine (Não Oficial)</span>
              <p className="text-[10.5px] text-slate-400 font-medium">Você escaneará o QR Code de qualquer número pré-existente de Luanda em instantes. Ideal para pequenas empresas, salões ou equipas de atendimentos sem burocracias.</p>
            </div>
            <div className="space-y-1 bg-slate-850/40 p-3 rounded-2xl border border-slate-800">
              <span className="font-black text-white text-[11px] block text-indigo-400">⚡ WhatsApp Cloud API (Oficial)</span>
              <p className="text-[10.5px] text-slate-400 font-medium">Configuração profissional oficial usando chaves de developer da Meta. Estabilidade inabalável de Webhook que nunca se desconecta, enviando milhares de faturas ou e-mails em massa.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid containing active connection cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        
        {/* Render each connected device card */}
        {devices.map((dev) => (
          <div 
            key={dev.id} 
            className="bg-white border border-slate-200 rounded-3xl p-5 shadow-3xs hover:shadow-xs transition duration-300 relative flex flex-col justify-between min-h-[300px] overflow-hidden group"
          >
            {/* Top Row status */}
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                {dev.responderMode === 'ai' ? (
                  <Bot className="w-4 h-4 text-[#00c09d] animate-bounce" />
                ) : dev.responderMode === 'n8n' ? (
                  <Workflow className="w-4 h-4 text-indigo-500 animate-pulse" />
                ) : (
                  <Smartphone className="w-4 h-4 text-amber-500" />
                )}
              </div>
              
              <div className="flex items-center gap-1">
                {/* Method label tag */}
                <span className={`text-[8.5px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  dev.type === 'cloud_api' 
                    ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' 
                    : 'bg-emerald-55/10 text-emerald-600 border border-emerald-100/30'
                }`}>
                  {dev.type === 'cloud_api' ? 'Official API' : 'Baileys QR'}
                </span>

                <button 
                  onClick={() => handleDeleteDevice(dev.id, dev.name)}
                  title="Remover conexão"
                  className="hover:text-red-500 text-slate-350 p-1 rounded-lg hover:bg-slate-50 transition shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Middle Content Row with WhatsApp logo, Name, and status */}
            <div className="my-4 text-center space-y-2">
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 border bg-[#128c7e] border-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none font-sans">
                  w
                </div>
                
                <h5 className="font-display font-black text-slate-900 text-md tracking-tight leading-none group-hover:text-[#00c09d] transition">
                  {dev.name}
                </h5>

                <Scan className="w-3.5 h-3.5 text-slate-350 opacity-80" />
              </div>

              <div className="text-[11.5px] text-slate-550 font-mono font-medium">
                📲 +244 {dev.phone}
              </div>

              {/* Status badges with green live pulses */}
              <div className="flex gap-2.5 mt-2.5 justify-center">
                <span className="text-[9.5px] font-black tracking-wide text-white bg-emerald-500 rounded-full px-4.5 py-1 select-none flex items-center gap-1.2">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  Sincronizado
                </span>
                {dev.isDefault && (
                  <span className="text-[9.5px] font-black tracking-wide text-white bg-slate-750 rounded-full px-4.5 py-1 select-none">
                    Linha Default
                  </span>
                )}
              </div>
            </div>

            {/* ⚙️ Responder Selector segmented buttons - matching user intent completely */}
            <div className="bg-slate-55/50 border border-slate-100 rounded-2xl p-2.5 mt-1 space-y-2 text-left">
              <div className="flex items-center justify-between text-[11px] font-sans font-black text-slate-700">
                <span className="flex items-center gap-1 text-slate-600">
                  <MousePointerClick className="w-3.5 h-3.5 text-[#00c09d]" /> Atendimento por:
                </span>
                <span className={`text-[8.5px] uppercase font-mono font-black px-1.8 py-0.5 rounded ${
                  dev.responderMode === 'ai' ? 'bg-[#f4fbf9] border border-emerald-100 text-[#00c09d]' :
                  dev.responderMode === 'n8n' ? 'bg-indigo-50 border border-indigo-100 text-indigo-500' :
                  'bg-amber-50 border border-amber-100 text-amber-500'
                }`}>
                  {dev.responderMode === 'ai' ? 'Megan IA' : dev.responderMode === 'n8n' ? 'Fluxo n8n' : 'Manual'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => handleSetResponderMode(dev.id, 'ai')}
                  className={`py-1.5 rounded-lg text-[9px] font-black text-center transition cursor-pointer leading-tight ${
                    dev.responderMode === 'ai' 
                      ? 'bg-[#00c09d] text-white shadow-3xs font-extrabold' 
                      : 'bg-white hover:bg-slate-50 text-slate-500 border border-slate-200/85'
                  }`}
                  title="Responde utilizando inteligência artificial sintonizada com treino"
                >
                  IA Megan
                </button>
                <button
                  onClick={() => handleSetResponderMode(dev.id, 'n8n')}
                  className={`py-1.5 rounded-lg text-[9px] font-black text-center transition cursor-pointer leading-tight ${
                    dev.responderMode === 'n8n' 
                      ? 'bg-indigo-600 text-white shadow-3xs font-extrabold' 
                      : 'bg-white hover:bg-slate-50 text-slate-500 border border-slate-200/85'
                  }`}
                  title="Responde seguindo a árvore lógica de processos do canvas n8n"
                >
                  Fluxo n8n
                </button>
                <button
                  onClick={() => handleSetResponderMode(dev.id, 'human')}
                  className={`py-1.5 rounded-lg text-[9px] font-black text-center transition cursor-pointer leading-tight ${
                    dev.responderMode === 'human' 
                      ? 'bg-amber-500 text-white shadow-3xs font-extrabold' 
                      : 'bg-white hover:bg-slate-50 text-slate-500 border border-slate-200/85'
                  }`}
                  title="Desliga robôs temporariamente para triagem manual dos assessores"
                >
                  Manual
                </button>
              </div>
            </div>

            {/* Direct WhatsApp Test Trigger anchor */}
            <div className="pt-2 shrink-0">
              <a
                href={`https://api.whatsapp.com/send?phone=244${dev.phone.replace(/\D/g, '')}&text=Ol%C3%A1%21%20Esta%20%C3%A9%20uma%20mensagem%20de%20teste%20de%20conex%C3%A3o%20do%20meu%20canal%20%22${encodeURIComponent(dev.name)}%22%20no%20sistema%20ZapAngola.%20O%20rob%C3%B4%20Megan%20IA%20e%20os%20fluxos%20est%C3%A3o%20ativos%21%2520%F0%9F%9A%80`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-500/10 hover:bg-emerald-550 hover:text-slate-950 border border-emerald-500/25 text-emerald-600 text-[10.5px] font-black py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition leading-snug text-center mt-3 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" /> Enviar Mensagem de Teste (Zap)
              </a>
            </div>

            {/* Bottom metadata indicators showing session diagnostics */}
            <div className="border-t border-slate-100 pt-2 text-center mt-2 flex items-center justify-between text-[9px] text-slate-400 font-mono">
              <span>UPTIME: 100%</span>
              <span>SIND: {dev.timestamp}</span>
            </div>
          </div>
        ))}

        {/* Add Connection Action Card */}
        <button 
          onClick={handleOpenAddModal}
          className="bg-white border-2 border-dashed border-slate-200 hover:border-[#00c09d] rounded-3xl p-5 flex flex-col items-center justify-center min-h-[300px] cursor-pointer hover:bg-slate-50/40 transition duration-300 group text-center"
        >
          <div className="w-12 h-12 rounded-full border border-slate-200 group-hover:border-emerald-200 bg-slate-50 group-hover:bg-emerald-50 flex items-center justify-center transition">
            <Plus className="w-5 h-5 text-slate-400 group-hover:text-[#00c09d] transition" />
          </div>
          <span className="text-[11px] font-black text-slate-500 group-hover:text-[#00c09d] font-sans tracking-wide mt-3 uppercase">Cadastrar Novo Canal</span>
          <p className="text-[10px] text-slate-400 max-w-[210px] mt-1 pr-1 font-medium leading-relaxed font-sans">Vincule linhas emuladas ou canais oficiais API da Meta para seu negócio.</p>
        </button>

      </div>

      {/* Accordion FAQ for technical training */}
      <div className="bg-slate-50/60 border border-slate-250/50 rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#00c09d]" />
          <h5 className="font-display font-black text-slate-800 text-[11px] uppercase tracking-wider">Perguntas Frequentes & Conselhos de Engenharia</h5>
        </div>

        <div className="space-y-2.5">
          {faqs.map((f, i) => (
            <div key={i} className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-3xs">
              <button 
                onClick={() => setActiveFAQ(activeFAQ === i ? null : i)}
                className="w-full text-left px-4 py-3 font-bold text-slate-700 text-xs flex items-center justify-between hover:bg-slate-50 cursor-pointer"
              >
                <span>{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${activeFAQ === i ? 'rotate-180' : ''}`} />
              </button>
              {activeFAQ === i && (
                <div className="px-4 pb-3.5 pt-0.5 text-[11px] text-slate-500 leading-relaxed font-sans border-t border-slate-50">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Floating pairing workflow MODAL (Supporting Baileys + Cloud API Selection with Terminal Emulator) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-3xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h5 className="font-display font-black text-slate-850 text-sm uppercase tracking-tight">Vincular Canal ZapAngola</h5>
                <p className="text-[10px] text-slate-400 mt-0.5 font-sans pr-4">Escolha o motor mais adaptado para disparar fluxos e IA.</p>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 transition p-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 0: Choose Connection architecture before adding */}
            {pairingStep === 0 && (
              <div className="space-y-4">
                
                {/* Method Switch segment buttons */}
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 px-1 rounded-2xl border border-slate-200/50">
                  <button
                    type="button"
                    onClick={() => setConnectionType('baileys')}
                    className={`py-2 px-0.5 rounded-xl text-[9px] font-black text-center cursor-pointer transition flex flex-col sm:flex-row items-center justify-center gap-1 leading-none ${
                      connectionType === 'baileys' 
                        ? 'bg-slate-900 text-white shadow-3xs' 
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" /> <span>QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConnectionType('pairing_code')}
                    className={`py-2 px-0.5 rounded-xl text-[9px] font-black text-center cursor-pointer transition flex flex-col sm:flex-row items-center justify-center gap-1 leading-none ${
                      connectionType === 'pairing_code' 
                        ? 'bg-slate-900 text-white shadow-3xs' 
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> <span>Via Código</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConnectionType('cloud_api')}
                    className={`py-2 px-0.5 rounded-xl text-[9px] font-black text-center cursor-pointer transition flex flex-col sm:flex-row items-center justify-center gap-1 leading-none ${
                      connectionType === 'cloud_api' 
                        ? 'bg-slate-900 text-white shadow-3xs' 
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <Server className="w-3.5 h-3.5" /> <span>Cloud API</span>
                  </button>
                </div>

                {/* Form based on selected setup type */}
                <form onSubmit={handleStartPairing} className="space-y-3.5 text-xs text-slate-700">
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-600 uppercase text-[9px] tracking-wider">Nome da Instância / Canal</label>
                    <input 
                      type="text"
                      required
                      value={newDeviceName}
                      onChange={(e) => setNewDeviceName(e.target.value)}
                      placeholder="Ex: Ruth Atendente, Vendas Luanda Central"
                      className="w-full border border-slate-200 focus:border-[#00c09d] rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#00c09d]/5 font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold text-slate-600 uppercase text-[9px] tracking-wider">Número de Telemóvel (+244)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 font-bold text-slate-400 font-mono">+244</span>
                      <input 
                        type="text"
                        required
                        value={newDevicePhone}
                        onChange={(e) => setNewDevicePhone(e.target.value)}
                        placeholder="923123456"
                        className="w-full border border-slate-200 focus:border-[#00c09d] rounded-xl pl-13 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#00c09d]/5 font-mono"
                      />
                    </div>
                  </div>

                  {/* Render additional Cloud API configurations dynamically */}
                  {connectionType === 'cloud_api' && (
                    <div className="space-y-3 pt-1 border-t border-slate-50">
                      <div className="space-y-1">
                        <label className="block font-bold text-slate-600 uppercase text-[9px] tracking-wider">Phone Number ID (ID da Linha na Meta)</label>
                        <input 
                          type="text"
                          required
                          value={phoneId}
                          onChange={(e) => setPhoneId(e.target.value)}
                          placeholder="Ex: 104992524312543"
                          className="w-full border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block font-bold text-slate-600 uppercase text-[9px] tracking-wider flex items-center justify-between">
                          <span>Token de Acesso Permanente</span>
                          <span className="text-[8px] text-slate-400 font-normal hover:underline cursor-help">Como obter?</span>
                        </label>
                        <input 
                          type="password"
                          required
                          value={accessToken}
                          onChange={(e) => setAccessToken(e.target.value)}
                          placeholder="Ex: EAAGy6ba97ZA0BO..."
                          className="w-full border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block font-bold text-slate-650 uppercase text-[9px] tracking-wider flex items-center gap-1">
                          <Key className="w-3 h-3 text-indigo-500" /> Webhook Verification Token
                        </label>
                        <input 
                          type="text"
                          required
                          value={webhookToken}
                          onChange={(e) => setWebhookToken(e.target.value)}
                          className="w-full border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs focus:outline-none font-mono text-slate-500"
                        />
                        <span className="text-[9px] text-slate-400 block pt-0.5">Insira esse valor nas configurações de Webhooks do painel do programador Meta.</span>
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-2.5 rounded-xl cursor-pointer shadow-xs font-display flex items-center justify-center gap-1.5 uppercase tracking-wide text-[10.5px]"
                  >
                    {connectionType === 'baileys' ? (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#00c09d]" /> Gerar Baileys QR Code
                      </>
                    ) : connectionType === 'pairing_code' ? (
                      <>
                        <Smartphone className="w-3.5 h-3.5 text-indigo-400" /> Gerar Código Pareamento
                      </>
                    ) : (
                      <>
                        <Workflow className="w-3.5 h-3.5 text-indigo-400" /> Verificar Chaves Meta
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Step 1: Connecting Server loading screen with real-time feedback */}
            {pairingStep === 1 && (
              <div className="text-center py-6 space-y-3 animate-fade-in">
                <RefreshCw className="w-10 h-10 text-slate-800 animate-spin mx-auto" />
                <p className="text-xs text-slate-700 font-mono font-bold animate-pulse">Solicitando canal unificado ao servidor ZapAngola...</p>
                
                {/* Simulated terminal logging rows */}
                <div className="bg-slate-950 text-[#00c09d] text-[9.5px] font-mono text-left p-3.5 rounded-2xl max-w-sm mx-auto space-y-1 block border border-slate-800 pointer-events-none select-none">
                  <div className="text-slate-450">&gt; npm run start:wa-engine</div>
                  <div>[WA-ENGINE] Initializing on port 3000...</div>
                  {connectionType === 'baileys' || connectionType === 'pairing_code' ? (
                    <>
                      <div>[Baileys Engine] auth.state initialized from /sessions/ginga</div>
                      <div>[Baileys Engine] connection.update: generating parameters...</div>
                    </>
                  ) : (
                    <>
                      <div>[Meta Client] payload verification handshake dispatching...</div>
                      <div>[Meta Client] headers: Authorization Bearer EAAGy6...</div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Show generated real QR Code or Pairing Console instructions */}
            {pairingStep === 2 && connectionType === 'baileys' && (
              <div className="text-center flex flex-col items-center space-y-4 animate-fade-in">
                <p className="text-xs text-slate-550 pr-4 pl-4 font-sans font-medium">
                  Abra o WhatsApp no telemóvel, vá em <strong>Dispositivos Associados</strong> &gt; <strong>Associar Dispositivo</strong> e aponte a câmara para ler o QR Code abaixo:
                </p>

                {/* Pulsing QR container mimicking websockets update */}
                <div 
                  onClick={handleConfirmPairing}
                  title="Clique para simular que escaneou com o telemóvel!"
                  className="bg-white p-3 rounded-2xl border border-slate-200.5 w-44 h-44 flex items-center justify-center relative group cursor-pointer shadow-3xs"
                >
                  <QrCode className="w-36 h-36 text-slate-900 animate-pulse" />
                  <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-3xs rounded-2xl opacity-100 sm:opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <span className="text-[10px] text-white font-black bg-[#00c09d] border border-emerald-400 px-4 py-2 rounded-xl shadow-xl select-none">Escánear QR na Marra</span>
                  </div>
                </div>

                {/* Real-time Baileys code callbacks log console */}
                <div className="w-full bg-slate-950 border border-slate-850 p-3 rounded-2xl text-left font-mono text-[9px] text-[#00c09d] space-y-1 block max-h-24 overflow-y-auto w-full">
                  <span className="text-slate-450 block font-bold border-b border-slate-800 pb-1 mb-1 relative uppercase text-[8px] flex items-center gap-1">
                    <Terminal className="w-3 h-3 text-[#00c09d]" /> Terminal Console d8 / Logs Baileys
                  </span>
                  <div>[baileys] code: "2@NfM+yW...-YwN6L"</div>
                  <div>[baileys] connection.update: qr status = updated</div>
                  <div className="text-yellow-405 animate-pulse">[baileys] waiting for smartphone camera sync...</div>
                </div>

                <div className="w-full space-y-1.5">
                  <p className="text-[10.5px] text-[#00c09d] font-bold bg-[#f4fbf9] border border-[#00c09d]/15 px-3 py-2 rounded-xl animate-pulse flex items-center gap-1.5 justify-center">
                    <span className="w-2 h-2 rounded-full bg-[#00c09d] animate-ping shrink-0" />
                    Autoconexão simulando scanner em {autoPairCountdown}s...
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium font-sans">
                    (Sem esperar? Clique no QR Code ou no botão para parear direto!)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPairing}
                  className="w-full bg-[#00c09d] hover:bg-emerald-600 text-white font-extrabold py-2.5 rounded-xl text-xs cursor-pointer shadow-sm transition-colors uppercase tracking-wide text-center"
                >
                  Conectar Canal de WhatsApp
                </button>
              </div>
            )}

            {pairingStep === 2 && connectionType === 'pairing_code' && (
              <div className="text-center flex flex-col items-center space-y-4 animate-fade-in text-slate-700">
                <p className="text-xs text-slate-555 pr-4 pl-4 font-sans font-medium">
                  Abra o WhatsApp no seu telemóvel, vá em <strong>Aparelhos conectados</strong> &gt; <strong>Conectar um aparelho</strong> &gt; <strong>Conectar com número de telefone</strong> e digite o código de 8 dígitos abaixo:
                </p>

                {/* Pulsing Code container mimicking websockets update */}
                <div 
                  onClick={handleConfirmPairing}
                  title="Clique para simular que inseriu o código no telemóvel!"
                  className="bg-slate-50 border border-slate-205 py-4 px-6 rounded-2xl w-full flex items-center justify-center relative group cursor-pointer shadow-3xs"
                >
                  <span className="font-mono text-xl font-extrabold text-slate-800 tracking-widest uppercase select-none group-hover:opacity-10 transition">
                    {pairingCode}
                  </span>
                  <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-3xs rounded-2xl opacity-100 sm:opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <span className="text-[10.5px] text-white font-black bg-indigo-600 border border-indigo-400 px-4 py-2 rounded-xl shadow-xl select-none">Inserir Código Manual</span>
                  </div>
                </div>

                {/* Real-time pairing session console logs */}
                <div className="w-full bg-slate-950 border border-slate-850 p-3 rounded-2xl text-left font-mono text-[9px] text-[#00c09d] space-y-1 block max-h-24 overflow-y-auto w-full">
                  <span className="text-slate-450 block font-bold border-b border-slate-800 pb-1 mb-1 relative uppercase text-[8px] flex items-center gap-1">
                    <Terminal className="w-3 h-3 text-[#00c09d]" /> Terminal Console d8 / Logs Baileys Phone Link
                  </span>
                  <div>[baileys] code-link: REQUEST PAIR CODE SUCCESS</div>
                  <div>[baileys] code-link: phone = +244 {newDevicePhone}</div>
                  <div>[baileys] code-link: waiting for pairing handshake...</div>
                  <div className="text-yellow-405 animate-pulse">[baileys] waiting for user typing on telephone...</div>
                </div>

                <div className="w-full space-y-1.5">
                  <p className="text-[10.5px] text-indigo-400 font-bold bg-indigo-50/20 border border-indigo-500/10 px-3 py-2 rounded-xl animate-pulse flex items-center gap-1.5 justify-center">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping shrink-0" />
                    Autoconexão pelo telemóvel em {autoPairCountdown}s...
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium font-sans">
                    (Sem esperar? Clique no código acima ou no botão abaixo para parear!)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPairing}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 rounded-xl text-xs cursor-pointer shadow-sm transition-colors uppercase tracking-wide text-center"
                >
                  Conectar Telemóvel Associado
                </button>
              </div>
            )}

            {/* Step 3: Success Screen with Click-to-Chat trigger */}
            {pairingStep === 3 && (
              <div className="text-center py-4 space-y-4 animate-fade-in flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-555 animate-bounce">
                  <Check className="w-7 h-7" />
                </div>
                
                <div className="space-y-1">
                  <h6 className="font-display font-black text-slate-900 text-sm uppercase tracking-tight">Canal Sincronizado!</h6>
                  <p className="text-[11px] text-slate-450 font-medium leading-relaxed">Sua linha móvel foi acoplada ao ecossistema ZapAngola com sucesso.</p>
                </div>

                <div className="bg-slate-55 border border-slate-200 p-3 rounded-2xl text-left w-full space-y-1 font-mono text-[10.5px]">
                  <div className="flex justify-between text-slate-450">
                    <span className="font-sans font-bold">Instância:</span>
                    <span className="text-slate-800 font-black">{newDeviceName}</span>
                  </div>
                  <div className="flex justify-between text-slate-450">
                    <span className="font-sans font-bold">Contato:</span>
                    <span className="text-emerald-600 font-black">+244 {newDevicePhone}</span>
                  </div>
                  <div className="flex justify-between text-slate-450">
                    <span className="font-sans font-bold">Método:</span>
                    <span className="text-slate-800 font-semibold text-[9.5px]">
                      {connectionType === 'cloud_api' ? 'Official Meta API' : connectionType === 'pairing_code' ? 'Código de Pareamento' : 'Baileys QR Code'}
                    </span>
                  </div>
                </div>

                <div className="w-full space-y-3 pt-1">
                  <p className="text-[10px] text-slate-450 leading-relaxed font-sans pr-1 pl-1 text-center">
                    Para receber a mensagem de notificação de conexão real e testar, clique abaixo para abrir seu WhatsApp com o convite de ativação carregado:
                  </p>

                  <a
                    href={`https://api.whatsapp.com/send?phone=244${newDevicePhone.replace(/\D/g, '')}&text=Ol%C3%A1%21%20O%20meu%20canal%20de%20WhatsApp%20%28%2B244%20${newDevicePhone}%29%2520foi%2520sincronizado%2520com%2520sucesso%2520%C3%A0%2520plataforma%2520ZapAngola.%2520O%2520rob%C3%B4%2520Megan%2520IA%2520de%2520vendas%2520j%C3%A1%2520est%C3%A1%2520funcionando%2521%2520%F0%9F%9A%80`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black py-3 px-4 rounded-xl text-[10.5px] shadow-3xs tracking-wide uppercase transition duration-200 cursor-pointer"
                  >
                    👉 Receber Mensagem no WhatsApp
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="text-[10px] font-bold text-slate-400 hover:text-slate-650 transition underline pt-1.5 cursor-pointer uppercase tracking-wider"
                >
                  Concluir e Fechar Painel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
