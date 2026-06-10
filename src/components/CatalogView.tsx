/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Scissors, 
  Target, 
  Share2, 
  Rocket, 
  Star, 
  LayoutGrid, 
  Shuffle, 
  Tag, 
  MessageSquare, 
  Folder, 
  Clock, 
  Plug, 
  Megaphone,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
  Edit2,
  Play,
  Settings,
  HelpCircle,
  Database,
  Link,
  Workflow
} from 'lucide-react';
import { FlowNode, Product, Service } from '../types';

interface CatalogViewProps {
  products: Product[];
  services: Service[];
  onAddProduct: (prod: Omit<Product, 'id'>) => void;
  onUpdateProduct: (prod: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddService: (serv: Omit<Service, 'id'>) => void;
  onUpdateService: (serv: Service) => void;
  onDeleteService: (id: string) => void;
  workflow?: FlowNode[];
  onSaveWorkflow?: (nodes: FlowNode[]) => void;
}

export function CatalogView({
  products,
  services,
  workflow,
  onSaveWorkflow
}: CatalogViewProps) {
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Workflow Canvas Nodes State
  const [nodes, setNodes] = useState<FlowNode[]>([]);

  // Local sync on mount or database updates
  useEffect(() => {
    if (workflow && workflow.length > 0) {
      setNodes(workflow);
    } else {
      setNodes([
        {
          id: 'node-start',
          type: 'Inicio',
          title: 'Início do fluxo',
          content: 'Gatilho: Cliente envia qualquer palavra-chave pelo WhatsApp.',
          iconColor: 'text-emerald-500',
          bgColor: 'bg-emerald-50',
          borderColor: 'border-emerald-250',
          x: 60,
          y: 160
        }
      ]);
    }
  }, [workflow]);

  // Drag-and-drop variables
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const scale = 1;
  const canvasRef = useRef<HTMLDivElement>(null);

  // Editing modal state variables
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [tempTitle, setTempTitle] = useState('');
  const [tempContent, setTempContent] = useState('');
  const [tempNextStepId, setTempNextStepId] = useState('');

  // Floating Test Balloon
  const [testResponse, setTestResponse] = useState<string | null>(null);

  // Sidebar components - matching n8n style node types
  const sidebarItems = [
    { type: 'Inicio', label: 'Início / Gatilho', icon: Rocket, iconColor: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' },
    { type: 'Conteúdo', label: 'Texto / Conteúdo', icon: Star, iconColor: 'text-sky-550', bg: 'bg-sky-50', border: 'border-sky-200' },
    { type: 'Menu', label: 'Menu de Decisões', icon: LayoutGrid, iconColor: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { type: 'Etiqueta', label: 'Etiqueta CRM', icon: Tag, iconColor: 'text-pink-500', bg: 'bg-pink-50', border: 'border-pink-200' },
    { type: 'Controlador de Chat', label: 'Moção Kanban', icon: MessageSquare, iconColor: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    { type: 'Integração', label: 'Integração Webhook', icon: Plug, iconColor: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' },
    { type: 'Remarketing', label: 'Remarketing Promo', icon: Megaphone, iconColor: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200' }
  ];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Create a new customized workflow node card on canvas
  const handleSpawnNode = (item: typeof sidebarItems[0]) => {
    const idx = nodes.length;
    const cleanId = `node-manual-${Date.now()}`;
    
    // Choose appropriate defaults
    let content = "";
    if (item.type === 'Etiqueta') {
      content = "Membro VIP";
    } else if (item.type === 'Controlador de Chat') {
      content = "Mover para 'Em Negociação'";
    } else if (item.type === 'Menu') {
      content = "Digite [1] p/ Catálogo, [2] p/ Salão de unhas, [3] p/ Humano.";
    } else if (item.type === 'Integração') {
      content = "https://meu-webhook.unitel.ao/v1/lead";
    } else {
      content = `Insira as opções de texto ou a ação deste nó de ${item.label.toLowerCase()} do robô de Luanda.`;
    }

    const freshNode: FlowNode = {
      id: cleanId,
      type: item.type,
      title: `${item.label} #${idx}`,
      content: content,
      iconColor: item.iconColor,
      bgColor: item.bg,
      borderColor: item.border,
      x: 150 + (idx * 80) % 360,
      y: 100 + (idx * 50) % 240
    };

    const updated = [...nodes, freshNode];
    setNodes(updated);
    if (onSaveWorkflow) {
      onSaveWorkflow(updated);
    }
    showToast(`Nó de "${item.label}" inserido no Canvas!`);
  };

  // Drag hander operations
  const handleNodeMouseDown = (e: React.MouseEvent, id: string) => {
    const target = e.target as HTMLElement;
    if (target.closest('.no-drag-area')) return;

    e.preventDefault();
    const node = nodes.find(n => n.id === id);
    if (!node) return;

    setDraggingNodeId(id);
    setDragOffset({
      x: e.clientX / scale - node.x,
      y: e.clientY / scale - node.y
    });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!draggingNodeId) return;
    
    setNodes(prev => prev.map(n => {
      if (n.id === draggingNodeId) {
        return {
          ...n,
          x: Math.max(10, e.clientX / scale - dragOffset.x),
          y: Math.max(10, e.clientY / scale - dragOffset.y)
        };
      }
      return n;
    }));
  };

  const handleCanvasMouseUp = () => {
    if (draggingNodeId) {
      if (onSaveWorkflow) {
        onSaveWorkflow(nodes);
      }
      setDraggingNodeId(null);
    }
  };

  // Editing card configurations
  const handleOpenEdit = (node: FlowNode) => {
    setEditingNodeId(node.id);
    setTempTitle(node.title);
    setTempContent(node.content);
    setTempNextStepId(node.nextStepId || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempTitle.trim()) return;

    const updated = nodes.map(n => {
      if (n.id === editingNodeId) {
        return { 
          ...n, 
          title: tempTitle.trim(), 
          content: tempContent.trim(),
          nextStepId: tempNextStepId || undefined
        };
      }
      return n;
    });

    setNodes(updated);
    if (onSaveWorkflow) {
      onSaveWorkflow(updated);
    }
    setEditingNodeId(null);
    showToast("Nó configurado e salvo com sucesso!");
  };

  const handleDeleteNode = (id: string) => {
    if (id === 'node-start') {
      showToast("O gatilho inicial de entrada é obrigatório!");
      return;
    }

    // Clean up any references pointing to this deleted node, preventing dead logical cycles
    const updated = nodes
      .filter(n => n.id !== id)
      .map(n => n.nextStepId === id ? { ...n, nextStepId: undefined } : n);

    setNodes(updated);
    if (onSaveWorkflow) {
      onSaveWorkflow(updated);
    }
    showToast("Bloco excluído da automação.");
  };

  const handleSaveFlow = () => {
    if (onSaveWorkflow) {
      onSaveWorkflow(nodes);
    }
    showToast("✓ Fluxo n8n salvo com sucesso no banco de dados!");
  };

  const handleShareFlow = () => {
    navigator.clipboard.writeText(window.location.origin);
    showToast("Link de distribuição n8n copiado! 🌐");
  };

  // Live Test Simulation Trigger inside workflow
  const handleTriggerTestAnimation = () => {
    setTestResponse("Carregando teste...");
    setTimeout(() => {
      const tagNode = nodes.find(n => n.type === 'Etiqueta');
      const textNode = nodes.find(n => n.type === 'Conteúdo' || n.type === 'Menu');
      
      let testMsg = "🤖 *[SIMULAÇÃO n8n SUCESSO]*\n\n";
      if (textNode) {
        testMsg += `💬 *Text Block de Saída*:\n"${textNode.content}"\n\n`;
      } else {
        testMsg += `💬 *Texto Padrão*: "Olá! O fluxo programado por blocos está ativo."\n\n`;
      }
      if (tagNode) {
        testMsg += `🏷️ *Ação Integrada*: Se o cliente interagir, a etiqueta *"${tagNode.content}"* será vinculada à sua ficha no Kanban!`;
      }
      setTestResponse(testMsg);
    }, 800);
  };

  return (
    <div className="flex flex-col flex-1 bg-white h-[calc(100vh-140px)] border border-slate-200/90 rounded-2xl overflow-hidden relative shadow-3xs text-left" id="flow-builder-catalog">
      
      {/* 🚀 Header Workspace row */}
      <header className="px-5 py-3 border-b border-slate-200/95 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-slate-50/60" id="flow-header">
        
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-[#00c09d]/10 text-[#00c09d] rounded-xl shrink-0">
            <Workflow className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-[13px] uppercase tracking-wider leading-none">
              Configurador de Automação n8n
            </h3>
            <p className="text-[10px] text-slate-400 font-sans mt-0.5">Desenhe gatilhos programáticos para interagir com o robô ou triar leads no Kanban.</p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={handleTriggerTestAnimation}
            className="border border-[#00c09d]/30 hover:border-[#00c09d]/70 text-[#00c09d] hover:bg-[#00c09d]/5 font-bold text-xs px-3 py-1.5 rounded-xl select-none transition cursor-pointer flex items-center gap-1.5"
            title="Ver simulação de resposta programada"
          >
            <Play className="w-3.5 h-3.5" /> Testar Fluxo
          </button>

          <button 
            onClick={handleShareFlow}
            className="border border-slate-200/80 hover:border-slate-300 text-slate-600 bg-white font-semibold text-xs px-3 py-1.5 rounded-xl select-none transition cursor-pointer flex items-center gap-1.2"
          >
            <Share2 className="w-3.5 h-3.5" /> Exportar
          </button>

          <button 
            onClick={handleSaveFlow}
            className="bg-[#00c09d] hover:bg-emerald-600 font-black text-white text-xs px-4.5 py-1.8 rounded-xl select-none transition cursor-pointer shadow-sm"
          >
            Gravar Automação
          </button>
        </div>
      </header>

      {/* 🗺️ Workspace Area */}
      <div className="flex flex-1 overflow-hidden relative" id="flow-workspace-body">
        
        {/* Left n8n Tools Drawer */}
        <aside 
          className={`bg-white border-r border-slate-200/90 transition-all duration-300 flex flex-col justify-between overflow-y-auto shrink-0 select-none ${
            sidebarOpen ? 'w-[205px] opacity-100 p-4' : 'w-0 opacity-0 pointer-events-none p-0'
          }`}
          id="flow-items-drawer"
        >
          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] font-mono font-black text-slate-400 block uppercase tracking-wider px-1">Gatilhos</span>
              <p className="text-[9px] text-slate-450 px-1 mt-0.5 leading-snug">Iniciam a sua régua de comunicação e ligam o motor n8n.</p>
            </div>
            
            <div className="space-y-1.8">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    onClick={() => handleSpawnNode(item)}
                    className="w-full border border-slate-200 hover:border-[#00c09d]/60 p-2.5 rounded-xl flex items-center gap-2.5 bg-white hover:bg-slate-50 cursor-pointer shadow-3xs text-left transition select-none group"
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${item.bg}`}>
                      <Icon className={`w-3.5 h-3.5 ${item.iconColor}`} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 font-sans tracking-tight leading-none">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[9.5px] text-slate-400 leading-normal border-t border-slate-100 pt-3 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-slate-350 shrink-0" />
            <span>Selecione conexões no painel de cada bloco para traçar beziers.</span>
          </div>
        </aside>

        {/* Collapsible drawer strip */}
        <div 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-4 border-r border-slate-200 bg-slate-50 hover:bg-slate-100/55 flex items-center justify-center cursor-pointer text-slate-350 hover:text-slate-500 transition shrink-0"
          title={sidebarOpen ? "Ocultar ferramentas" : "Mostrar ferramentas"}
        >
          {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </div>

        {/* Interactive workspace builder canvas */}
        <div 
          ref={canvasRef}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          className="flex-1 relative overflow-hidden h-full cursor-grab bg-slate-50/25 active:cursor-grabbing select-none"
          style={{
            backgroundImage: `radial-gradient(circle, #e2e8f0 1.25px, transparent 1.25px)`,
            backgroundSize: '16px 16px'
          }}
          id="flow-grid-canvas"
        >
          {/* Dynamic connectors layer (rendering real flowconnections as Bezier SVG pathways) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {nodes.map((node) => {
              if (!node.nextStepId) return null;
              
              const targetNode = nodes.find(n => n.id === node.nextStepId);
              if (!targetNode) return null;

              // Connections coordinates calculation (approx center blocks)
              const fromX = node.x + 190;
              const fromY = node.y + 35;
              const toX = targetNode.x;
              const toY = targetNode.y + 35;

              // Smooth curved pipeline line
              const ctrlX = fromX + (toX - fromX) * 0.45;

              return (
                <g key={`pipe-${node.id}-${targetNode.id}`}>
                  <path
                    d={`M ${fromX} ${fromY} C ${ctrlX} ${fromY}, ${ctrlX} ${toY}, ${toX} ${toY}`}
                    fill="none"
                    stroke="#00c09d"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                    className="opacity-80-all"
                  />
                  {/* Floating pointer dot to mark travel direction */}
                  <circle
                    cx={(fromX + toX) / 2}
                    cy={(fromY + toY) / 2}
                    r="3"
                    fill="#00c09d"
                    className="animate-ping"
                  />
                </g>
              );
            })}
          </svg>

          {/* Render individual node cards as customized cards */}
          {nodes.map((node) => {
            const isStart = node.id === 'node-start';
            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                style={{
                  transform: `translate(${node.x}px, ${node.y}px)`,
                  width: '200px'
                }}
                className={`absolute bg-white rounded-2xl border p-3 shadow-3xs hover:shadow-2xs transition-shadow duration-200 z-10 cursor-grab active:cursor-grabbing ${
                  isStart 
                    ? 'border-[#00c09d] ring-4 ring-[#00c09d]/5 bg-[#f4fbf9]' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Visual Header */}
                <div className="flex items-center justify-between border-b border-dashed border-slate-100 pb-1.5 mb-1.5 select-none">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Database className={`w-3.5 h-3.5 ${node.iconColor || 'text-slate-500'} shrink-0`} />
                    <span className="text-[10px] font-black uppercase tracking-wider truncate text-slate-800">
                      {node.title}
                    </span>
                  </div>

                  {/* Actions (trash/edit) */}
                  <div className="flex items-center gap-0.5 shrink-0 no-drag-area">
                    <button 
                      onClick={() => handleOpenEdit(node)}
                      className="text-slate-405 hover:text-[#00c09d] p-0.5 rounded cursor-pointer hover:bg-slate-50 transition"
                      title="Editar Propriedades"
                    >
                      <Edit2 className="w-2.8 h-2.8" />
                    </button>
                    {!isStart && (
                      <button 
                        onClick={() => handleDeleteNode(node.id)}
                        className="text-slate-400 hover:text-red-500 p-0.5 rounded cursor-pointer hover:bg-slate-50 transition"
                        title="Remover Bloco"
                      >
                        <Trash2 className="w-2.8 h-2.8" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Content description inside the card */}
                <div className="space-y-1">
                  <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest block">{node.type}</span>
                  <p className="text-[10px] text-slate-500 font-sans leading-normal truncate-3-lines">
                    {node.content}
                  </p>
                </div>

                {/* Draw connection output socket link if nextStep is mapped */}
                {node.nextStepId && (
                  <div className="mt-2.5 pt-1.5 border-t border-slate-50 flex items-center gap-1 text-[8.5px] font-mono font-bold text-slate-400 truncate">
                    <Link className="w-2.5 h-2.5 text-[#00c09d] shrink-0" />
                    <span>Conectado p/ {nodes.find(n => n.id === node.nextStepId)?.title || "Próximo"}</span>
                  </div>
                )}
              </div>
            );
          })}

        </div>

      </div>

      {/* Floating test output balloon */}
      {testResponse && (
        <div className="absolute bottom-6 right-6 max-w-xs w-72 bg-slate-900 text-white rounded-2xl p-4 shadow-xl z-30 space-y-2 border border-slate-850 animate-fade-in text-xs font-sans">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.8">
            <span className="font-extrabold font-mono text-[9px] uppercase tracking-wider text-[#00c09d]">Canal Simulação WhatsApp</span>
            <button onClick={() => setTestResponse(null)} className="text-slate-450 hover:text-white font-bold">X</button>
          </div>
          <p className="leading-relaxed whitespace-pre-line text-slate-200">
            {testResponse}
          </p>
          <div className="text-[9px] text-slate-500 italic">
            Para testar isso de verdade na conversa, vá na aba 'Mensagens / Chat' no menu, selecione um lead e interaja!
          </div>
        </div>
      )}

      {/* Interactive Toast */}
      {toastMessage && (
        <div className="absolute top-14 left-1/2 transform -translate-x-1/2 bg-[#1c1d1f] text-white border border-slate-750 font-bold tracking-tight rounded-full px-5 py-2 text-xs z-50 flex items-center gap-2 shadow-2xl animate-pulse">
          <span className="text-[#00c09d]">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 🔮 MODAL: NODE CONFIGURATION WITH LINK DRAW SUPPORT */}
      {editingNodeId && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-3xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-display font-black text-slate-900 text-xs tracking-wider uppercase flex items-center gap-1">
                <Settings className="w-4 h-4 text-[#00c09d]" /> Parâmetros do Bloco
              </span>
              <button 
                onClick={() => setEditingNodeId(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs text-slate-700">
              
              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">Nome de Identificação (Título)</label>
                <input 
                  type="text"
                  required
                  value={tempTitle}
                  onChange={(e) => setTempTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#00c09d]"
                />
              </div>

              {/* Mapeamento de Conexão - n8n Connect block selection */}
              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px] flex items-center gap-1">
                  <Link className="w-3 h-3 text-[#00c09d]" /> Mapeamento: Conectar Próximo Passo a
                </label>
                <select
                  value={tempNextStepId}
                  onChange={(e) => setTempNextStepId(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d] cursor-pointer text-xs"
                >
                  <option value="">-- Sem próximo passo conectado --</option>
                  {nodes
                    .filter(n => n.id !== editingNodeId) // Avoid circular references to self
                    .map((other) => (
                      <option key={other.id} value={other.id}>
                        {other.title} ({other.type})
                      </option>
                    ))}
                </select>
                <span className="text-[9px] text-slate-400 block pt-0.5">Ao conectar, o simulador do ZapAngola seguirá essa rota ao terminar de falar.</span>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-bold uppercase text-[9px]">
                  {nodes.find(n => n.id === editingNodeId)?.type === 'Etiqueta' 
                    ? 'Opção: Valor da Etiqueta no CRM' 
                    : 'Texto de Saída / Automatismo do Bloco'}
                </label>
                <textarea 
                  rows={4}
                  required
                  value={tempContent}
                  onChange={(e) => setTempContent(e.target.value)}
                  placeholder="Se for etiqueta, insira o nome. Se for texto, insira as opções que o robô falará para Luanda..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#00c09d] text-xs font-sans leading-relaxed"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#00c09d] hover:bg-emerald-600 font-extrabold text-white py-2.5 rounded-xl transition text-center"
              >
                Confirmar Configuração
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
