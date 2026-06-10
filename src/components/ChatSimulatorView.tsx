/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, Users, Sparkles, Send, Bot, Smartphone, 
  User, CheckCheck, RefreshCw, UserCheck, Plus, ArrowRight, ShieldAlert 
} from 'lucide-react';
import { Client, Message } from '../types';

interface ChatSimulatorViewProps {
  clients: Client[];
  activeClientId: string | null;
  setActiveClientId: (id: string) => void;
  onSendClientMessage: (clientId: string, content: string, forceHandover?: boolean) => Promise<void>;
  onSendHumanManualReply: (clientId: string, content: string) => void;
  onAddClient: (name: string, phone: string) => void;
}

export function ChatSimulatorView({
  clients,
  activeClientId,
  setActiveClientId,
  onSendClientMessage,
  onSendHumanManualReply,
  onAddClient
}: ChatSimulatorViewProps) {
  
  // State variables
  const [activeClient, setActiveClient] = useState<Client | null>(null);
  const [clientMessageInput, setClientMessageInput] = useState('');
  const [humanMessageInput, setHumanMessageInput] = useState('');
  const [sendingId, setSendingId] = useState<string | null>(null);
  
  // Registration of new mock customer to simulate
  const [showAddClientForm, setShowAddClientForm] = useState(false);
  const [newMockName, setNewMockName] = useState('');
  const [newMockPhone, setNewMockPhone] = useState('924888222');
  const [phoneError, setPhoneError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync active client selection state
  useEffect(() => {
    if (activeClientId) {
      const found = clients.find((c) => c.id === activeClientId);
      if (found) {
        setActiveClient(found);
      }
    } else if (clients.length > 0) {
      setActiveClientId(clients[0].id);
    }
  }, [activeClientId, clients, setActiveClientId]);

  // Handle messages scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeClient?.messages]);

  // Angolan operator check and addition
  const handleAddNewMockClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMockName || !newMockPhone) return;

    const cleanPhone = newMockPhone.replace(/\s+/g, '');
    if (!/^(91|92|93|94|95|99)\d{7}$/.test(cleanPhone)) {
      setPhoneError("Número inválido. Deve começar com 91, 92, 93, 94, 95 ou 99, e ter 9 dígitos.");
      return;
    }

    onAddClient(newMockName, `+244 ${newMockPhone}`);
    
    // Reset fields
    setPhoneError('');
    setNewMockName('');
    setNewMockPhone('924888222');
    setShowAddClientForm(false);
  };

  // Helper values to trigger fast, one-click prompts for testing
  const fastPrompts = [
    { label: "Preço do Vestido", text: "Quanto custa o vestido tradicional samakaka?" },
    { label: "Serviço Manicure", text: "Gostaria de saber preços e horários para as unhas/nail art." },
    { label: "Entregas Luanda", text: "Vocês fazem entrega em Luanda? Tem taxas?" },
    { label: "Aceitam IBAN?", text: "Quais são os métodos de pagamento aceites? Aceitam transferência BAI?" },
    { label: "Falar Humano (Gatilho)", text: "Preciso de ajuda urgente, quero falar com um atendente humano." }
  ];

  const handleSendPrompt = async (textToSend: string) => {
    if (!activeClient || sendingId) return;
    setSendingId(activeClient.id);
    
    // Pass text to sender handler
    await onSendClientMessage(activeClient.id, textToSend);
    setSendingId(null);
  };

  const handleClientSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientMessageInput.trim() || !activeClient || sendingId) return;

    const trimmed = clientMessageInput;
    setClientMessageInput('');
    setSendingId(activeClient.id);

    await onSendClientMessage(activeClient.id, trimmed);
    setSendingId(null);
  };

  const handleHumanSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!humanMessageInput.trim() || !activeClient) return;

    const trimmed = humanMessageInput;
    setHumanMessageInput('');
    onSendHumanManualReply(activeClient.id, trimmed);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs h-[540px] grid grid-cols-1 md:grid-cols-12" id="chat-simulator-arena">
      
      {/* Left panel: Clients selection list */}
      <div className="md:col-span-4 border-r border-slate-100 flex flex-col justify-between h-full bg-slate-50/50">
        <div className="p-4 border-b border-slate-100 space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-slate-800 text-sm">Contatos Ativa</h4>
            <button
              onClick={() => setShowAddClientForm(!showAddClientForm)}
              className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-600 px-2 py-1 rounded-md cursor-pointer transition font-mono flex items-center gap-1"
            >
              <Plus className="w-3" /> Novo
            </button>
          </div>

          {showAddClientForm ? (
            <form onSubmit={handleAddNewMockClient} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 text-xs">
              <span className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Simular Novo Cliente</span>
              <div className="space-y-1">
                <input 
                  type="text" 
                  value={newMockName}
                  onChange={(e) => setNewMockName(e.target.value)}
                  placeholder="Nome do cliente" 
                  required
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>
              <div className="space-y-1">
                <div className="relative">
                  <span className="absolute left-2 top-1.5 text-slate-400 font-bold">+244</span>
                  <input 
                    type="text" 
                    value={newMockPhone}
                    onChange={(e) => setNewMockPhone(e.target.value)}
                    placeholder="924888222" 
                    required
                    className="w-full border border-slate-200 rounded-lg pl-11 pr-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>
              </div>
              {phoneError && (
                <span className="block text-[10px] text-red-500 font-bold leading-normal">{phoneError}</span>
              )}
              <button 
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-1 px-3 rounded text-[11px] cursor-pointer"
              >
                Adicionar e Sincronizar
              </button>
            </form>
          ) : null}
        </div>

        {/* List scrollable section */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {clients.map((c) => {
            const isSelected = c.id === activeClient?.id;
            const lastMsg = c.messages[c.messages.length - 1];
            
            // Check if human currently oversees this chat
            const hasHumanHandover = c.messages.some((m) => m.sender === 'human');

            return (
              <button
                key={c.id}
                onClick={() => { setActiveClientId(c.id); setShowAddClientForm(false); }}
                className={`w-full p-3 rounded-xl transition flex gap-3 text-left items-start cursor-pointer ${
                  isSelected ? 'bg-white border border-slate-200 shadow-xs' : 'hover:bg-slate-100/50'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs uppercase text-slate-600 font-mono">
                  {c.name.slice(0, 2)}
                </div>
                
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs truncate leading-normal">{c.name}</span>
                    <span className="text-[9px] text-slate-400 font-mono shrink-0">
                      {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-slate-400 truncate leading-snug">
                    {lastMsg ? lastMsg.content : "Sem mensagens trocadas"}
                  </p>

                  <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded capitalize">
                      {c.stage}
                    </span>
                    {hasHumanHandover && (
                      <span className="text-[9px] bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded flex items-center gap-0.5">
                        <UserCheck className="w-2.5 h-2.5" /> Humano
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right panel: Simulated WhatsApp Chat layout */}
      <div className="md:col-span-8 flex flex-col justify-between h-full bg-slate-100/40 relative">
        {activeClient ? (
          <>
            {/* Header chat room */}
            <div className="bg-white border-b border-slate-100 p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold font-mono">
                  ZAP
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 text-sm leading-none">{activeClient.name}</h5>
                  <span className="text-[10px] text-slate-400 font-mono tracking-wide block mt-1">Conectado: {activeClient.phone}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full text-slate-400 font-mono tracking-wide uppercase flex items-center gap-1">
                  <Bot className="w-3.5 h-3.5 text-emerald-500" /> Mode: Gemini IA active
                </span>
              </div>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5" id="simulation-messages-box">
              {activeClient.messages.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Sem histórico recente. Envie uma mensagem como cliente abaixo!
                </div>
              ) : (
                activeClient.messages.map((m) => {
                  const isClient = m.sender === 'client';
                  const isAi = m.sender === 'ai';
                  const isHuman = m.sender === 'human';

                  return (
                    <div 
                      key={m.id} 
                      className={`flex ${isClient ? 'justify-start' : 'justify-end'} group`}
                    >
                      <div className={`max-w-[75%] rounded-2xl p-3 shadow-xs space-y-1 relative ${
                        isClient 
                          ? 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none' 
                          : isAi 
                            ? 'bg-emerald-500 text-slate-950 rounded-tr-none' 
                            : 'bg-indigo-600 text-white rounded-tr-none' // Human intervention
                      }`}>
                        
                        {/* Sender small flag */}
                        <span className={`block text-[8px] font-mono uppercase tracking-widest ${
                          isClient ? 'text-slate-400' : 'text-slate-200'
                        } pb-0.5`}>
                          {isClient ? activeClient.name : isAi ? 'IA Assistente' : 'Atendente Ruth (Humana)'}
                        </span>

                        {/* Text formatting simulated markdown */}
                        <p className="text-xs font-sans leading-relaxed whitespace-pre-line font-medium" style={{ wordBreak: 'break-word' }}>
                          {m.content}
                        </p>

                        <div className="flex items-center justify-end gap-1 text-[9px] opacity-65 pt-1 font-mono">
                          <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {!isClient && <CheckCheck className="w-3" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {sendingId === activeClient.id && (
                <div className="flex justify-end p-2">
                  <div className="bg-slate-200/70 text-slate-600 rounded-xl px-4 py-2 text-[10px] font-semibold font-mono flex items-center gap-2 animate-pulse">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Robô analisando catálogo e preparando resposta...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Down interaction zone */}
            <div className="bg-white border-t border-slate-100 p-4 space-y-4 shrink-0">
              
              {/* Prompt Buttons templates for easier reviews */}
              <div className="space-y-1.5 pb-2">
                <span className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">
                  Testar com perguntas rápidas à IA (Um Clique):
                </span>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {fastPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendPrompt(p.text)}
                      disabled={!!sendingId}
                      className="text-[10px] bg-slate-50 border border-slate-200 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-500 px-2.5 py-1.5 rounded-lg shrink-0 font-medium font-sans cursor-pointer transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action input boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Simulator: Client sends message */}
                <form onSubmit={handleClientSend} className="space-y-2 border-r border-slate-50 pr-2">
                  <span className="block text-[10px] font-bold text-emerald-600 font-mono uppercase">
                    1. Escrever como CLÍENTE (Simulador)
                  </span>
                  <div className="relative">
                    <input
                      type="text"
                      value={clientMessageInput}
                      onChange={(e) => setClientMessageInput(e.target.value)}
                      placeholder="Simular pergunta do cliente..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-10 py-2.5 text-xs text-slate-800 font-sans focus:outline-none focus:border-emerald-500 focus:bg-white"
                    />
                    <button 
                      type="submit" 
                      title="Enviar como cliente"
                      className="absolute right-2 top-2 text-emerald-500 hover:text-emerald-600 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>

                {/* Overwrite: Human worker replies manually */}
                <form onSubmit={handleHumanSend} className="space-y-2">
                  <span className="block text-[10px] font-bold text-indigo-500 font-mono uppercase flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> 2.Intervir como ATENDENTE (Ruth)
                  </span>
                  <div className="relative">
                    <input
                      type="text"
                      value={humanMessageInput}
                      onChange={(e) => setHumanMessageInput(e.target.value)}
                      placeholder="Enviar resposta de atendente humana..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-10 py-2.5 text-xs text-slate-800 font-sans focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                    <button 
                      type="submit" 
                      title="Enviar manual"
                      className="absolute right-2 top-2 text-indigo-500 hover:text-indigo-600 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </>
        ) : (
          <div className="text-center py-20 text-xs text-slate-400 font-sans">
            Selecione ou crie um cliente para simular a resposta inteligente de IA.
          </div>
        )}
      </div>

    </div>
  );
}
