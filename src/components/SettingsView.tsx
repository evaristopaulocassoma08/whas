/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  MessageSquare, 
  CheckSquare, 
  Globe, 
  Tag, 
  FolderGit2, 
  Users, 
  Library, 
  Clock, 
  Network, 
  Smartphone, 
  Key, 
  Plus, 
  Trash2, 
  Shield, 
  Save, 
  Activity,
  Edit2,
  Check
} from 'lucide-react';
import { CompanyConfig, UserSession, WhatsAppConnection, ActivityLog } from '../types';
import { WhatsAppView } from './WhatsAppView';

interface SettingsViewProps {
  company: CompanyConfig;
  session: UserSession;
  connection: WhatsAppConnection;
  onUpdateCompany: (updated: Partial<CompanyConfig>) => void;
  onUpdateConnection: (updated: Partial<WhatsAppConnection>) => void;
  onAddLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function SettingsView({
  company,
  session,
  connection,
  onUpdateCompany,
  onUpdateConnection,
  onAddLog
}: SettingsViewProps) {
  
  // Secondary level tab selection
  const [activeSubTab, setActiveSubTab] = useState<'empresa' | 'respostas_rapidas' | 'campos' | 'variavel_global' | 'etiquetas' | 'departamento' | 'equipe' | 'bibliotecas' | 'horarios' | 'fluxo_padrao' | 'conexoes' | 'api'>('empresa');

  // Input states
  const [editingName, setEditingName] = useState(false);
  const [companyNameValue, setCompanyNameValue] = useState(company.name);
  
  // Toggle states matching screenshot
  const [acceptCalls, setAcceptCalls] = useState(false);
  const [transcribeAudio, setTranscribeAudio] = useState(true);
  const [separateChats, setSeparateChats] = useState(false);

  // License activation flow
  const [licenseCode, setLicenseCode] = useState('');
  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [licenseActive, setLicenseActive] = useState(false);

  // Quick replies list demo state
  const [quickReplies, setQuickReplies] = useState([
    { shortcut: 'ola', text: 'Olá! Seja muito bem-vindo à nossa empresa. Como podemos ajudar hoje?' },
    { shortcut: 'preco', text: 'Temos opções de serviços a partir de 4.500 KZ e produtos a partir de 18.500 KZ. Aceita Unitel Money!' },
    { shortcut: 'pagamento', text: 'Nossos dados bancários para transferência (BAI): AO06 0040 0000 7831 2910 1019 2.' }
  ]);
  const [newShortcut, setNewShortcut] = useState('');
  const [newTextMessage, setNewTextMessage] = useState('');

  // Global variables state
  const [globalVars, setGlobalVars] = useState([
    { name: 'PIX_KEY', value: 'evaristopaulocassoma00@gmail.com' },
    { name: 'SUPPORT_LINK', value: 'https://wa.me/244923121098' },
    { name: 'CATALOG_PDF', value: 'https://frontzapp.co/catalog.pdf' }
  ]);
  const [newVarName, setNewVarName] = useState('');
  const [newVarValue, setNewVarValue] = useState('');

  // API Integration state
  const [apiKey, setApiKey] = useState('fz_live_29471ab2098dcf776b22f18ce92a');
  const [webhookUrl, setWebhookUrl] = useState('https://minhaempresa.com/webhooks/whatsapp');

  // Tag list state
  const [tags, setTags] = useState([
    { name: 'Novo Lead', color: '#3b82f6' },
    { name: 'Aguardando Pagamento', color: '#f59e0b' },
    { name: 'Convertido', color: '#10b981' },
    { name: 'Inativo', color: '#ef4444' }
  ]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#00a884');

  // Team roster state
  const [team, setTeam] = useState([
    { name: 'Evaristo Paulo Cassoma', email: 'evaristopaulocassoma00@gmail.com', role: 'Proprietário', status: 'Online' },
    { name: 'Ruth Atendente', email: 'ruth.suporte@gingafashion.ao', role: 'Auxiliar', status: 'Online' },
    { name: 'Suporte ZapAngola', email: 'suporte@zapangola.ao', role: 'Administrador', status: 'Offline' }
  ]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');

  // Save Company Rename handler
  const handleSaveRename = () => {
    if (!companyNameValue.trim()) return;
    onUpdateCompany({ name: companyNameValue.trim() });
    setEditingName(false);
    onAddLog({
      actor: "Configurações",
      action: `Empresa renomeada para "${companyNameValue.trim()}"`,
      status: "info"
    });
  };

  const handleAddQuickReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortcut.trim() || !newTextMessage.trim()) return;
    setQuickReplies([...quickReplies, { shortcut: newShortcut.trim().toLowerCase(), text: newTextMessage.trim() }]);
    setNewShortcut('');
    setNewTextMessage('');
    onAddLog({
      actor: "Respostas Rápidas",
      action: `Adicionado atalho de resposta rápida "/${newShortcut}"`,
      status: "success"
    });
  };

  const handleDeleteQuickReply = (shortcut: string) => {
    setQuickReplies(quickReplies.filter(r => r.shortcut !== shortcut));
  };

  const handleAddGlobalVar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVarName.trim() || !newVarValue.trim()) return;
    setGlobalVars([...globalVars, { name: newVarName.trim().toUpperCase(), value: newVarValue.trim() }]);
    setNewVarName('');
    setNewVarValue('');
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    setTags([...tags, { name: newTagName.trim(), color: newTagColor }]);
    setNewTagName('');
  };

  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;
    setTeam([...team, { name: newMemberName.trim(), email: newMemberEmail.trim(), role: 'Atendente', status: 'Offline' }]);
    setNewMemberName('');
    setNewMemberEmail('');
  };

  const handleActivateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseCode.trim()) return;
    setLicenseActive(true);
    setShowLicenseModal(false);
    onAddLog({
      actor: "Licenciamento",
      action: "Licença corporativa ativada e validada com sucesso via código de recarga",
      status: "success"
    });
  };

  // Secondary sub sidebar menu items
  const menuItems = [
    { id: 'empresa', label: 'Empresa', icon: Building2 },
    { id: 'respostas_rapidas', label: 'Respostas Rápidas', icon: MessageSquare },
    { id: 'campos', label: 'Campos', icon: CheckSquare },
    { id: 'variavel_global', label: 'Variável global', icon: Globe },
    { id: 'etiquetas', label: 'Etiquetas', icon: Tag },
    { id: 'departamento', label: 'Departamento', icon: FolderGit2 },
    { id: 'equipe', label: 'Equipe', icon: Users },
    { id: 'bibliotecas', label: 'Bibliotecas', icon: Library },
    { id: 'horarios', label: 'Horários', icon: Clock },
    { id: 'fluxo_padrao', label: 'Fluxo padrão', icon: Network },
    { id: 'conexoes', label: 'Conexões', icon: Smartphone },
    { id: 'api', label: 'API', icon: Key },
  ] as const;

  return (
    <div className="flex gap-6 min-h-[calc(100vh-140px)] bg-[#f8fafc]" id="settings-view-panel">
      
      {/* 1. SUB-SIDEBAR (List of Config Options) */}
      <aside className="w-56 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-1 shadow-xs" id="settings-sub-sidebar">
        <h4 className="text-[13px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-3 px-3">Configurações</h4>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSubTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold select-none transition cursor-pointer text-left ${
                isActive 
                  ? 'text-[#00c09d] bg-[#f4fbf9] font-extrabold' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-3.8 h-3.8 ${isActive ? 'text-[#00c09d]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      {/* 2. MAIN WORKSPACE */}
      <section className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-6 min-h-[500px] shadow-xsRelative" id="settings-main-workspace">
        
        {/* Top Header Panel Row */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-6">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-600 font-mono tracking-widest block mb-0.5">Definições Globais</span>
            <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5">
              Configurações
            </h3>
          </div>

          {/* Icon Badge corresponding to 'Configurações ⚙️' pill */}
          <div className="bg-[#1e293b] px-4 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-2 shadow-sm shrink-0">
            <span>Configurações</span>
            <span className="text-[13px]">⚙️</span>
          </div>
        </div>

        {/* ----------------- SUB-TAB: EMPRESA ----------------- */}
        {activeSubTab === 'empresa' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-extrabold text-slate-800 text-base">Painel de Configurações</h4>
              <p className="text-slate-400 text-xs mt-0.5">Personalize as Configurações</p>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100">
              
              {/* BLOCK 1: Renomear empresa */}
              <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h5 className="text-[13px] font-bold text-slate-800">Renomear empresa</h5>
                  <p className="text-slate-500 text-xs">Clique aqui para alterar o nome da empresa.</p>
                  
                  {editingName ? (
                    <div className="flex gap-2 mt-2 max-w-sm">
                      <input 
                        type="text" 
                        value={companyNameValue}
                        onChange={(e) => setCompanyNameValue(e.target.value)}
                        className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-emerald-500 w-full"
                      />
                      <button 
                        onClick={handleSaveRename}
                        className="bg-[#00a884] text-white text-[11px] px-3 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer hover:bg-emerald-600 transition"
                      >
                        <Check className="w-3 h-3" /> Salvar
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-mono font-semibold text-[#00a884] bg-emerald-50 px-2 py-0.5 rounded w-fit mt-1">
                      Atual: {company.name}
                    </div>
                  )}
                </div>

                {!editingName && (
                  <button 
                    onClick={() => { setEditingName(true); setCompanyNameValue(company.name); }}
                    className="border border-slate-200/80 text-[#00a884] hover:bg-emerald-50/45 text-xs font-bold px-4 py-1.5 rounded-full transition shrink-0 cursor-pointer text-center"
                  >
                    Alterar nome
                  </button>
                )}
              </div>

              {/* BLOCK 2: Email da empresa */}
              <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h5 className="text-[13px] font-bold text-slate-800">Email da empresa</h5>
                  <p className="text-slate-500 text-xs select-none">Email utilizado para cobrança do produto, atual é</p>
                  <span className="block text-xs font-mono text-slate-700 bg-slate-50 border border-slate-100 rounded px-2.5 py-1 w-fit mt-1">
                    {session.email}
                  </span>
                </div>
              </div>

              {/* BLOCK 3: Aceitar Chamada */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5 pr-4">
                  <h5 className="text-[13px] font-bold text-slate-800">Aceitar Chamada</h5>
                  <p className="text-slate-500 text-xs">Ative esta opção para permitir o recebimento de chamadas.</p>
                </div>
                <div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={acceptCalls} 
                      onChange={(e) => setAcceptCalls(e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00a884]"></div>
                  </label>
                </div>
              </div>

              {/* BLOCK 4: Transcrever o áudio */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5 pr-4">
                  <h5 className="text-[13px] font-bold text-slate-800">Transcrever o áudio</h5>
                  <p className="text-slate-500 text-xs">Ative esta opção para transcrever os áudios consome de 100 a 1500 tokens de IA.</p>
                </div>
                <div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={transcribeAudio} 
                      onChange={(e) => setTranscribeAudio(e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00a884]"></div>
                  </label>
                </div>
              </div>

              {/* BLOCK 5: Separar atendimentos (Usuário) */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5 pr-4">
                  <h5 className="text-[13px] font-bold text-slate-800">Separar atendimentos (Usuário)</h5>
                  <p className="text-slate-500 text-xs">Habilite esta funcionalidade para organizar os atendimentos por usuário, facilitando o acompanhamento.</p>
                </div>
                <div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={separateChats} 
                      onChange={(e) => setSeparateChats(e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00a884]"></div>
                  </label>
                </div>
              </div>

              {/* BLOCK 6: Ativar licença */}
              <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h5 className="text-[13px] font-bold text-slate-800">Ativar licença</h5>
                  <p className="text-slate-500 text-xs">Clique em 'Ativar por código' para inserir o código de licença e desbloquear funcionalidades.</p>
                  
                  {licenseActive && (
                    <div className="text-emerald-600 text-xs font-bold font-mono mt-1 select-none flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded w-fit">
                      ✓ Licença Premium Validada
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setShowLicenseModal(true)}
                  className="border border-slate-200/80 text-[#00a884] hover:bg-emerald-50/45 text-xs font-bold px-4 py-1.5 rounded-full transition shrink-0 cursor-pointer text-center"
                >
                  Ativar por código
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: RESPOSTAS RÁPIDAS ----------------- */}
        {activeSubTab === 'respostas_rapidas' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Atalhos de Conversa de Respostas Rápidas</h4>
              <p className="text-slate-400 text-xs">Crie atalhos precedidos por barra "/" para que seus atendentes ou robô enviem respostas frequentes instantaneamente.</p>
            </div>

            <form onSubmit={handleAddQuickReply} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
              <div className="sm:col-span-3 space-y-1">
                <label className="text-[11px] font-extrabold block text-slate-500 font-mono">ATALHO</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 font-mono font-bold text-slate-400">/</span>
                  <input 
                    type="text" 
                    value={newShortcut}
                    onChange={(e) => setNewShortcut(e.target.value)}
                    placeholder="preco"
                    className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-3 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div className="sm:col-span-7 space-y-1">
                <label className="text-[11px] font-extrabold block text-slate-500 font-mono">MENSAGEM DE TEXTO AUTOMÁTICA</label>
                <input 
                  type="text" 
                  value={newTextMessage}
                  onChange={(e) => setNewTextMessage(e.target.value)}
                  placeholder="Selecione o produto de sua preferência do catálogo..."
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button 
                  type="submit"
                  className="w-full bg-[#00a884] hover:bg-emerald-600 text-white text-xs font-bold py-1.8 rounded-lg cursor-pointer flex items-center justify-center gap-1 py-1.8 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar
                </button>
              </div>
            </form>

            <div className="border border-slate-200/60 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left text-slate-500">
                <thead className="bg-slate-55 bg-slate-50 text-[10px] uppercase font-mono font-extrabold text-slate-400 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Atalho</th>
                    <th className="px-4 py-3">Mensagem Respondida</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {quickReplies.map((reply) => (
                    <tr key={reply.shortcut} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600">/{reply.shortcut}</td>
                      <td className="px-4 py-3 leading-relaxed max-w-sm sm:max-w-md truncate">{reply.text}</td>
                      <td className="px-4 py-3 text-right">
                        <button 
                          onClick={() => handleDeleteQuickReply(reply.shortcut)}
                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: CAMPOS ----------------- */}
        {activeSubTab === 'campos' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Campos Customizados de Atendimento</h4>
              <p className="text-slate-400 text-xs">Crie variáveis locais para indexar o histórico dos contatos e coletar respostas de formulários no WhatsApp.</p>
            </div>

            <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
              <CheckSquare className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-550 max-w-sm mx-auto leading-relaxed">
                Nenhum campo personalizado complexo criado ainda. Configure campos adicionais como "NOME_DO_PET", "TAMANHO_UNHA" ou "IBAN_CLIENTE" para que a IA salve no perfil CRM.
              </p>
              <button className="bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition">
                Criar Novo Campo
              </button>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: VARIÁVEL GLOBAL ----------------- */}
        {activeSubTab === 'variavel_global' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Variáveis Globais do Sistema</h4>
              <p className="text-slate-400 text-xs">Acelere a edição de mídias definindo chaves de texto estáticas para links, chaves, contas bancárias e telefones.</p>
            </div>

            <form onSubmit={handleAddGlobalVar} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-55 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="sm:col-span-4 space-y-1">
                <label className="text-[10px] font-extrabold block text-slate-400 font-mono">NOME DA CHAVE (UPPERCASE)</label>
                <input 
                  type="text" 
                  value={newVarName}
                  onChange={(e) => setNewVarName(e.target.value)}
                  placeholder="EX: PIX_KEY"
                  className="w-full bg-white border border-slate-250 border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-6 space-y-1">
                <label className="text-[10px] font-extrabold block text-slate-400 font-mono">VALOR ESTÁTICO DE SUBSTITUIÇÃO</label>
                <input 
                  type="text" 
                  value={newVarValue}
                  onChange={(e) => setNewVarValue(e.target.value)}
                  placeholder="evaristopaulocassoma00@gmail.com"
                  className="w-full bg-white border border-slate-250 border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button 
                  type="submit"
                  className="w-full bg-[#00a884] hover:bg-emerald-600 text-white text-xs font-bold py-1.8 rounded-lg cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </form>

            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              {globalVars.map((v) => (
                <div key={v.name} className="flex items-center justify-between px-4 py-3 border-b border-slate-100 last:border-none hover:bg-slate-50/50">
                  <div className="space-y-0.5">
                    <span className="font-mono font-bold text-[#00a884] bg-emerald-50 px-2 py-0.5 rounded">{`{{${v.name}}}`}</span>
                    <span className="block text-[11px] text-slate-500 font-mono select-all mt-1">{v.value}</span>
                  </div>
                  <button 
                    onClick={() => setGlobalVars(globalVars.filter(x => x.name !== v.name))}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: ETIQUETAS ----------------- */}
        {activeSubTab === 'etiquetas' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Etiquetas / Marcadores do WhatsApp</h4>
              <p className="text-slate-400 text-xs">Classifique tags coloridas para organizar os clientes no funil do CRM de acompanhamento.</p>
            </div>

            <form onSubmit={handleAddTag} className="flex gap-2.5 max-w-md bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
              <input 
                type="text" 
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Ex: VIP Client"
                className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1 text-xs focus:outline-none"
              />
              <input 
                type="color" 
                value={newTagColor}
                onChange={(e) => setNewTagColor(e.target.value)}
                className="w-10 h-8 rounded border border-slate-200 p-0 cursor-pointer bg-white shrink-0"
              />
              <button 
                type="submit" 
                className="bg-[#00a884] hover:bg-emerald-600 text-white text-xs font-bold px-4 py-1.5 rounded-lg cursor-pointer"
              >
                Adicionar
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {tags.map((tag) => (
                <div 
                  key={tag.name} 
                  style={{ borderLeftColor: tag.color }}
                  className="bg-white border-l-4 border border-slate-150 rounded-xl p-3 flex justify-between items-center shadow-3xs"
                >
                  <span className="text-xs font-semibold text-slate-700">{tag.name}</span>
                  <button 
                    onClick={() => setTags(tags.filter(t => t.name !== tag.name))}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: DEPARTAMENTO ----------------- */}
        {activeSubTab === 'departamento' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Fila de Atendimento por Departamentos</h4>
              <p className="text-slate-400 text-xs">Crie filas automáticas de direcionamento humano no menu do robô (comercial, entrega, administrativo, etc.).</p>
            </div>

            <div className="space-y-3">
              <div className="bg-white border border-slate-200/85 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <h6 className="font-bold text-slate-800 text-xs">Departamento 1: Atendimento Comercial</h6>
                  <p className="text-[11px] text-slate-400">Direciona clientes para cotações e agendamentos.</p>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-500 font-bold px-2.5 py-1 rounded">2 Agendados</span>
              </div>
              
              <div className="bg-white border border-slate-200/85 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <h6 className="font-bold text-slate-800 text-xs">Departamento 2: Suporte ao Cliente & Entregas</h6>
                  <p className="text-[11px] text-slate-400">Verifica o envio de encomendas e ajuda pós-venda.</p>
                </div>
                <span className="text-[10px] bg-sky-50 text-sky-500 font-bold px-2.5 py-1 rounded">1 Atendente</span>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: EQUIPE ----------------- */}
        {activeSubTab === 'equipe' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Time de Operadores no CRM</h4>
              <p className="text-slate-400 text-xs">Conceda acessos seguros aos colaboradores da sua empresa para gerenciarem o chat ao vivo simultaneamente.</p>
            </div>

            <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[10px] font-bold block text-slate-500">NOME COMPLETO</label>
                <input 
                  type="text" 
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Ex: Ruth Mendonça"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[10px] font-bold block text-slate-500">E-MAIL DE ACESSO</label>
                <input 
                  type="email" 
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="ruth@gingafashion.ao"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button 
                  type="submit"
                  className="w-full bg-[#00a884] hover:bg-emerald-600 text-white text-xs font-bold py-1.8 rounded-lg cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </form>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left text-slate-500">
                <thead className="bg-slate-50 text-[10px] uppercase font-mono font-extrabold text-slate-400 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">Nome</th>
                    <th className="px-4 py-2.5">E-mail</th>
                    <th className="px-4 py-2.5">Grupo / Permissão</th>
                    <th className="px-4 py-2.5 text-right">Ações / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {team.map((user) => (
                    <tr key={user.email} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-semibold text-slate-850">{user.name}</td>
                      <td className="px-4 py-3 font-mono text-slate-500">{user.email}</td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 text-slate-750 px-2 py-0.5 rounded text-[10px] font-semibold">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${
                          user.status === 'Online' ? 'text-emerald-500' : 'text-slate-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: BIBLIOTECAS ----------------- */}
        {activeSubTab === 'bibliotecas' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Biblioteca de Mídias Arquivadas</h4>
              <p className="text-slate-400 text-xs">Importe o catálogo de produtos e áudios de gravação para que a inteligência artificial Megan os anexe nas conversas.</p>
            </div>

            <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
              <Library className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Nenhum ficheiro oficial anexado à biblioteca unificada. Carregue apresentações de slides ou mensagens gravadas (.ogg) para disparo imediato.
              </p>
              <button className="bg-[#00a884] hover:bg-[#008f6f] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition">
                Fazer Upload de Mídias
              </button>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: HORÁRIOS ----------------- */}
        {activeSubTab === 'horarios' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Horários de Funcionamento da Empresa</h4>
              <p className="text-slate-400 text-xs">Configure seu expediente comercial para disparar mensagens alternativas automatizadas em períodos fora de serviço.</p>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-200/80 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-700">
                <span className="font-semibold">Segunda a Sexta-feira:</span>
                <span className="font-mono text-[#00a884] bg-emerald-50 px-2 py-0.5 rounded font-bold">08:00h às 18:00h</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-700">
                <span className="font-semibold">Sábado:</span>
                <span className="font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-semibold">09:00h às 13:00h</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-700">
                <span className="font-semibold">Domingo e Feriados Nacionais:</span>
                <span className="font-mono text-red-500 bg-red-55 bg-red-50 px-2 py-0.5 rounded font-semibold">Sem Expediente (Auto-Responder Ativo)</span>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: FLUXO PADRÃO ----------------- */}
        {activeSubTab === 'fluxo_padrao' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Diagramas de Entrada Principais</h4>
              <p className="text-slate-400 text-xs">Especifique qual o robô inicial é ativado ao receber faturas ou conversas de anúncios Meta.</p>
            </div>

            <div className="max-w-md space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold block text-slate-400 font-mono">SAUDAÇÃO INICIAL DO WHATSAPP</label>
                <select className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-sans focus:outline-none focus:border-emerald-500">
                  <option>Fluxo de Boas Vindas Especial com IA Megan</option>
                  <option>Menu de Sub-opções Clássico</option>
                  <option>Atalho Direto para Fila de Atendentes</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold block text-[#00a884] font-mono">FILTRO DE PALAVRAS CHAVE CHAVE</label>
                <select className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-sans focus:outline-none focus:border-emerald-500">
                  <option>Simulado - Redirecionar para Ruth se digitarem "suporte/humano"</option>
                  <option>Menu geral numérico simples</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUB-TAB: CONEXÕES (WHATSAPP SCANNER INTEGRADO) ----------------- */}
        {activeSubTab === 'conexoes' && (
          <div className="animate-fadeIn">
            <WhatsAppView 
              connection={connection}
              onUpdateConnection={onUpdateConnection}
              onAddLog={onAddLog}
            />
          </div>
        )}

        {/* ----------------- SUB-TAB: API ----------------- */}
        {activeSubTab === 'api' && (
          <div className="space-y-6 animate-fadeIn text-left">
            <div>
              <h4 className="font-display font-bold text-slate-800 text-base">Credenciais de API e Webhook de Entrada</h4>
              <p className="text-slate-400 text-xs">Integre sistemas externos como faturadoras locais, ERP, CRM corporativo ou gatilhos automáticos do Google Sheets.</p>
            </div>

            <div className="space-y-4 text-xs font-sans">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">Token de Integração Secreto (Bearer Key)</label>
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    value={apiKey} 
                    readOnly
                    className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs bg-slate-50 font-mono select-all text-slate-650"
                  />
                  <button 
                    onClick={() => { navigator.clipboard.writeText(apiKey); alert("Chave de API copiada para a área de transferência!"); }}
                    className="bg-[#00a884] hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Copiar
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-700">URL do Webhook de Produção (Recebimento de Eventos)</label>
                <input 
                  type="text" 
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="pt-2">
                <button 
                  onClick={() => alert("Configurações de Webhook salvas com sucesso!")}
                  className="bg-[#00a884] hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg cursor-pointer shadow-xs"
                >
                  Salvar Webhook
                </button>
              </div>
            </div>
          </div>
        )}

      </section>

      {/* 3. LICENSE CODE DIALOG MODAL */}
      {showLicenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-250 rounded-2xl p-6 w-[360px] shadow-2xl text-left space-y-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Shield className="w-5 h-5 text-[#00a884]" /> Ativar por código
              </h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Digite a chave de recarga licenciada ou código ZapAngola para ativar seu servidor e desbloquear números adicionais.
              </p>
            </div>

            <form onSubmit={handleActivateLicense} className="space-y-3">
              <input 
                type="text" 
                required
                value={licenseCode}
                onChange={(e) => setLicenseCode(e.target.value)}
                placeholder="Ex AAA1-BBB2-CCC3-DDD4"
                className="w-full border border-slate-200 rounded-lg p-2.5 text-xs font-mono uppercase focus:outline-none focus:border-emerald-500"
              />

              <div className="flex justify-end gap-2.5 pt-1.5">
                <button 
                  type="button"
                  onClick={() => setShowLicenseModal(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-[#00a884] hover:bg-emerald-600 text-white font-bold px-3.5 py-1.5 rounded-lg text-xs cursor-pointer shadow-sm"
                >
                  Ativar Servidor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
