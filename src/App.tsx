/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { LandingView } from './components/LandingView';
import { DashboardView } from './components/DashboardView';
import { CatalogView } from './components/CatalogView';
import { TrainingView } from './components/TrainingView';
import { WhatsAppView } from './components/WhatsAppView';
import { ChatSimulatorView } from './components/ChatSimulatorView';
import { CRMView } from './components/CRMView';
import { BillingView } from './components/BillingView';
import { AdminView } from './components/AdminView';
import { SupabaseView } from './components/SupabaseView';
import { SettingsView } from './components/SettingsView';
import { BroadcastView, AudienceView, GroupsView, AutomationView } from './components/ExtraViews';

import { AppState, UserSession, CompanyConfig, Product, Service, TrainingConfig, WhatsAppConnection, Client, Invoice, ActivityLog, Message, FlowNode } from './types';
import { Sparkles, HelpCircle, Bot, LogOut, CheckCircle, Smartphone } from 'lucide-react';

export default function App() {
  // Authentication & session state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);

  // App core state
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [company, setCompany] = useState<CompanyConfig | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [training, setTraining] = useState<TrainingConfig | null>(null);
  const [connection, setConnection] = useState<WhatsAppConnection | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [workflow, setWorkflow] = useState<FlowNode[]>([]);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Platform global stats
  const [globalStats, setGlobalStats] = useState({
    totalMessagesSent: 1540,
    totalClientsServed: 82,
    aiAccuracy: 96,
    activeCompanies: 114
  });

  // Load database from express backend
  const loadDatabaseFromServer = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/db/get');
      const data = await res.json();
      
      const db: AppState = data.appDb;
      
      setCompany(db.company);
      setProducts(db.products);
      setServices(db.services);
      setTraining(db.training);
      setConnection(db.connection);
      setClients(db.clients);
      setInvoices(db.invoices);
      setLogs(db.logs);
      setWorkflow(db.workflow || []);
      if (db.clients && db.clients.length > 0) {
        setActiveClientId(db.clients[0].id);
      }
      
      if (data.stats) {
        setGlobalStats(data.stats);
      }
    } catch (err) {
      console.error("Error fetching state from backend database:", err);
    } finally {
      setLoading(false);
    }
  };

  // Hydrate on load
  useEffect(() => {
    loadDatabaseFromServer();
  }, []);

  // Save/Synchronize latest AppState structures directly back to Express backend REST DB
  const saveStateToBackup = async (updatedDb: Partial<AppState>) => {
    try {
      // Load current full state
      const res = await fetch('/api/db/get');
      const data = await res.json();
      const currentFullState = data.appDb;

      const mergedState = {
        ...currentFullState,
        ...updatedDb
      };

      await fetch('/api/db/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newState: mergedState })
      });
    } catch (error) {
      console.error("Failed to sync structural changes to backend DB:", error);
    }
  };

  // Auth callback handlers
  const handleLoginSuccess = (userSession: UserSession, companyDetails?: Partial<CompanyConfig>) => {
    setSession(userSession);
    setIsAuthenticated(true);
    
    // If the registered user provides new company credentials, save it immediately
    if (userSession.role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('dashboard');
    }

    if (company && companyDetails) {
      const updatedComp = { ...company, ...companyDetails };
      setCompany(updatedComp);
      saveStateToBackup({ company: updatedComp });

      // Add a registration custom log
      const registerLog: ActivityLog = {
        id: `log-reg-${Date.now()}`,
        actor: companyDetails.name || "Nova Empresa",
        action: `Nova conta registada no sector de ${companyDetails.sector} com sucesso.`,
        timestamp: new Date().toISOString(),
        status: 'success'
      };
      const updatedLogs = [registerLog, ...logs];
      setLogs(updatedLogs);
      saveStateToBackup({ logs: updatedLogs });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSession(null);
  };

  // Adding product
  const handleAddProduct = (newProd: Omit<Product, 'id'>) => {
    const item: Product = {
      ...newProd,
      id: `prod-${Date.now()}`
    };
    const updated = [...products, item];
    setProducts(updated);
    saveStateToBackup({ products: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Catálogo",
      action: `Artigo "${newProd.name}" adicionado com preço de ${newProd.price.toLocaleString('pt-PT')} KZ`,
      timestamp: new Date().toISOString(),
      status: 'success'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Updating product
  const handleUpdateProduct = (updatedProd: Product) => {
    const updated = products.map((p) => p.id === updatedProd.id ? updatedProd : p);
    setProducts(updated);
    saveStateToBackup({ products: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Catálogo",
      action: `Artigo "${updatedProd.name}" atualizado (Preço: ${updatedProd.price.toLocaleString('pt-PT')} KZ)`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Deleting product
  const handleDeleteProduct = (id: string) => {
    const deletedItem = products.find((p) => p.id === id);
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveStateToBackup({ products: updated });

    if (deletedItem) {
      const log: ActivityLog = {
        id: `log-${Date.now()}`,
        actor: "Catálogo",
        action: `Removido produto "${deletedItem.name}"`,
        timestamp: new Date().toISOString(),
        status: 'warning'
      };
      const updatedLogs = [log, ...logs];
      setLogs(updatedLogs);
      saveStateToBackup({ logs: updatedLogs });
    }
  };

  // Adding service
  const handleAddService = (newServ: Omit<Service, 'id'>) => {
    const item: Service = {
      ...newServ,
      id: `serv-${Date.now()}`
    };
    const updated = [...services, item];
    setServices(updated);
    saveStateToBackup({ services: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Catálogo",
      action: `Serviço "${newServ.name}" registado por ${newServ.price.toLocaleString('pt-PT')} KZ`,
      timestamp: new Date().toISOString(),
      status: 'success'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Deleting service
  const handleDeleteService = (id: string) => {
    const deletedItem = services.find((s) => s.id === id);
    const updated = services.filter((s) => s.id !== id);
    setServices(updated);
    saveStateToBackup({ services: updated });

    if (deletedItem) {
      const log: ActivityLog = {
        id: `log-${Date.now()}`,
        actor: "Catálogo",
        action: `Serviço "${deletedItem.name}" removido`,
        timestamp: new Date().toISOString(),
        status: 'warning'
      };
      const updatedLogs = [log, ...logs];
      setLogs(updatedLogs);
      saveStateToBackup({ logs: updatedLogs });
    }
  };

  // Updating service
  const handleUpdateService = (updatedServ: Service) => {
    const updated = services.map((s) => s.id === updatedServ.id ? updatedServ : s);
    setServices(updated);
    saveStateToBackup({ services: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Catálogo",
      action: `Serviço "${updatedServ.name}" atualizado (Preço: ${updatedServ.price.toLocaleString('pt-PT')} KZ)`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Training updates
  const handleUpdateTraining = (updatedFields: Partial<TrainingConfig>) => {
    if (training) {
      const updated = { ...training, ...updatedFields };
      setTraining(updated);
    }
  };

  const handleSaveTrainingConfig = () => {
    if (training) {
      saveStateToBackup({ training });
    }
  };

  // WhatsApp connection updates
  const handleUpdateConnection = (updatedFields: Partial<WhatsAppConnection>) => {
    const defaultConn: WhatsAppConnection = {
      status: 'disconnected',
      phoneNumber: '',
      deviceName: '',
      qrCodeUrl: '',
      isAiResponderActive: true
    };
    const updated = { ...(connection || defaultConn), ...updatedFields };
    setConnection(updated);
    saveStateToBackup({ connection: updated });
  };

  // Dynamic Simulator messaging (links directly to backend Gemini AI router)
  const handleSendClientMessage = async (clientId: string, clientMessage: string, forceHandover = false) => {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, clientMessage, forceHandover })
      });
      const data = await res.json();
      
      if (data.success && data.appDb) {
        // Sync full state from updated backend DB
        setClients(data.appDb.clients);
        setLogs(data.appDb.logs);
      }
    } catch (err) {
      console.error("Error communicating with WhatsApp Simulator backend AI router:", err);
    }
  };

  // Human clerk manual reply override
  const handleSendHumanManualReply = (clientId: string, content: string) => {
    const updatedClients = clients.map((c) => {
      if (c.id === clientId) {
        const timestamp = new Date().toISOString();
        const humanMsg: Message = {
          id: `msg-human-${Date.now()}`,
          sender: 'human',
          content,
          timestamp,
          status: 'sent'
        };
        const messages = [...c.messages, humanMsg];
        return {
          ...c,
          messages,
          lastContactAt: timestamp
        };
      }
      return c;
    });

    setClients(updatedClients);
    saveStateToBackup({ clients: updatedClients });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Atendimento Manual",
      action: `Atendente Ruth enviou mensagem para "${clients.find(c => c.id === clientId)?.name}"`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Registering a new customer inside the simulator
  const handleAddClient = (name: string, phone: string) => {
    const item: Client = {
      id: `cli-${Date.now()}`,
      name,
      phone,
      tags: ["Novo Lead"],
      notes: "Simulador criado pelo painel da empresa",
      messages: [],
      stage: 'lead',
      lastContactAt: new Date().toISOString()
    };
    const updated = [...clients, item];
    setClients(updated);
    setActiveClientId(item.id);
    saveStateToBackup({ clients: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "CRM",
      action: `Adicionado novo contacto para simular: ${name} (${phone})`,
      timestamp: new Date().toISOString(),
      status: 'success'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Move client down CRM pipeline
  const handleUpdateClientStage = (id: string, stage: Client['stage']) => {
    const clientName = clients.find((c) => c.id === id)?.name || "Cliente";
    const updated = clients.map((c) => {
      if (c.id === id) {
        return { ...c, stage };
      }
      return c;
    });
    setClients(updated);
    saveStateToBackup({ clients: updated });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "CRM Funil",
      action: `Fase do lead "${clientName}" atualizada para [${stage}]`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  const handleUpdateClientNotes = (id: string, notes: string) => {
    const updated = clients.map((c) => {
      if (c.id === id) {
        return { ...c, notes };
      }
      return c;
    });
    setClients(updated);
    saveStateToBackup({ clients: updated });
  };

  const handleUpdateClientTags = (id: string, tags: string[]) => {
    const updated = clients.map((c) => {
      if (c.id === id) {
        return { ...c, tags };
      }
      return c;
    });
    setClients(updated);
    saveStateToBackup({ clients: updated });
  };

  // Upload bill receipt proof
  const handleUploadInvoiceProof = (invoiceId: string, proofName: string, refCode: string) => {
    const updatedInvoices = invoices.map((inv) => {
      if (inv.id === invoiceId) {
        return {
          ...inv,
          proofName,
          referenceCode: refCode,
          status: 'pending' as const
        };
      }
      return inv;
    });
    setInvoices(updatedInvoices);
    saveStateToBackup({ invoices: updatedInvoices });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: company ? company.name : "Empresa",
      action: `Enviado comprovante de fatura de pagamento para a fatura #${invoiceId} (${refCode})`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // Client requests selection of plan trigger
  const handleTriggerPlanSelect = (plan: 'basic' | 'professional' | 'enterprise') => {
    // Generates a mock pending invoice in Kwanzas corresponding to the selected plan
    const amount = plan === 'basic' ? 15000 : plan === 'professional' ? 45000 : 110000;
    const planLabel = plan === 'basic' ? 'Básico' : plan === 'professional' ? 'Profissional' : 'Empresarial';

    const newInvoice: Invoice = {
      id: `inv-gen-${Date.now().toString().slice(-4)}`,
      companyName: company ? company.name : "Minha Empresa",
      planName: planLabel,
      amount,
      paymentMethod: 'transfer',
      status: 'pending',
      date: new Date().toISOString()
    };

    const updatedInv = [newInvoice, ...invoices];
    setInvoices(updatedInv);
    saveStateToBackup({ invoices: updatedInv });

    // Logger
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      actor: "Faturamento",
      action: `Gerada fatura de renovação de plano para [Plano ${planLabel}] no valor de ${amount.toLocaleString('pt-PT')} KZ`,
      timestamp: new Date().toISOString(),
      status: 'info'
    };
    const updatedLogs = [log, ...logs];
    setLogs(updatedLogs);
    saveStateToBackup({ logs: updatedLogs });
  };

  // General Admin approvals
  const handleApproveInvoice = async (invoiceId: string, approve: boolean) => {
    try {
      const res = await fetch('/api/admin/approve-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId, approve })
      });
      const data = await res.json();
      
      if (data.success && data.appDb) {
        setInvoices(data.appDb.invoices);
        setLogs(data.appDb.logs);
        if (session) {
          const updatedSession = {
            ...session,
            plan: data.appDb.session.plan,
            isActive: data.appDb.session.isActive
          };
          setSession(updatedSession);
        }
      }
    } catch (e) {
      console.error("Error approving client subscription billing:", e);
    }
  };

  const handleAddLog = (logObj: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const fullLog: ActivityLog = {
      ...logObj,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    const updated = [fullLog, ...logs];
    setLogs(updated);
    saveStateToBackup({ logs: updated });
  };

  // Loading indicator
  if (loading || !company || !training || !connection) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 text-slate-200">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-mono text-xs text-slate-400">Restaurando banco de dados ZapAngola...</p>
      </div>
    );
  }

  // Not authenticated? Show the presentation / landing
  if (!isAuthenticated || !session) {
    return <LandingView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans" id="applet-dashboard-layout">
      
      {/* Dynamic Sidebar navigation */}
      <Sidebar 
        session={session} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout}
        whatsappStatus={connection.status}
        companyName={company.name}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* Main content space wrapper */}
      <div className={`transition-all duration-300 ${isCollapsed ? 'pl-20' : 'pl-64'} min-h-screen flex flex-col justify-between`}>
        
        {/* Upper Top Navbar */}
        <header className="bg-white border-b border-slate-200/90 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-extrabold text-[#0f172a] text-base flex items-center gap-2">
              <span>{activeTab === 'dashboard' ? 'Estatísticas Gerais' :
                    activeTab === 'catalog' ? 'Fluxos de Conversa' :
                    activeTab === 'training' ? 'Atendimento (IA)' :
                    activeTab === 'whatsapp' ? 'Conexão WhatsApp' :
                    activeTab === 'chat' ? 'Bate Papo ao vivo' :
                    activeTab === 'crm' ? 'Kanban' :
                    activeTab === 'broadcast' ? 'Transmissão de Campanhas' :
                    activeTab === 'audience' ? 'Módulo de Audiência' :
                    activeTab === 'groups' ? 'Gerente de grupo' :
                    activeTab === 'automation' ? 'Regras de Automação' :
                    activeTab === 'settings' ? 'Configurações' :
                    activeTab === 'billing' ? 'Cobranças & Documentos' :
                    activeTab === 'supabase' ? 'Supabase PostgreSQL' : 'Consola de Moderação'}</span>
            </h2>
            <span className="text-[10px] bg-slate-100 text-slate-500 rounded px-2.5 py-1 font-mono uppercase tracking-wide">
              {session.role === 'admin' ? 'Administrador' : 'Empresa'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <span className={`w-2 h-2 rounded-full ${
                connection.status === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
              }`} />
              <span className="font-mono">LINHA: [+244 {company.phone}]</span>
            </div>

            {/* Quick Toggle for user to play Admin */}
            {session.role === 'company' && (
              <button
                onClick={() => {
                  setSession({
                    email: 'admin@zapangola.ao',
                    role: 'admin',
                    companyId: 'admin-main',
                    plan: 'enterprise',
                    isActive: true
                  });
                  setActiveTab('admin');
                }}
                className="text-xs text-indigo-600 hover:text-indigo-500 hover:underline font-semibold"
              >
                Simular Modo Admin →
              </button>
            )}

            {session.role === 'admin' && (
              <button
                onClick={() => {
                  setSession({
                    email: 'evaristopaulocassoma00@gmail.com',
                    role: 'company',
                    companyId: 'ginga-company-001',
                    plan: 'professional',
                    isActive: true
                  });
                  setActiveTab('dashboard');
                }}
                className="text-xs text-emerald-600 hover:text-emerald-500 hover:underline font-semibold"
              >
                Voltar à Empresa →
              </button>
            )}

            {/* Thiago Hora Profile dropdown pill */}
            <div className="flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-full shadow-3xs cursor-pointer select-none">
              <div className="w-5.5 h-5.5 rounded-full bg-[#00c09d] text-white flex items-center justify-center font-bold text-[10.5px]">
                TH
              </div>
              <span className="text-xs font-bold text-slate-705 font-sans tracking-tight">
                Thiago Hora
              </span>
              <span className="text-[10px] text-slate-400">▼</span>
            </div>
          </div>
        </header>

        {/* Tab content renderer */}
        <main className="p-6 flex-grow max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={globalStats}
              company={company}
              whatsappStatus={connection.status}
              logs={logs}
              productsCount={products.length}
              servicesCount={services.length}
              clients={clients}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogView
              products={products}
              services={services}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddService={handleAddService}
              onUpdateService={handleUpdateService}
              onDeleteService={handleDeleteService}
              workflow={workflow}
              onSaveWorkflow={(updatedNodes) => {
                setWorkflow(updatedNodes);
                saveStateToBackup({ workflow: updatedNodes });
              }}
            />
          )}

          {activeTab === 'training' && (
            <TrainingView
              training={training}
              onUpdateTraining={handleUpdateTraining}
              onSaveConfig={handleSaveTrainingConfig}
              products={products}
              services={services}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddService={handleAddService}
              onUpdateService={handleUpdateService}
              onDeleteService={handleDeleteService}
            />
          )}

          {activeTab === 'whatsapp' && (
            <WhatsAppView
              connection={connection}
              onUpdateConnection={handleUpdateConnection}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'chat' && (
            <ChatSimulatorView
              clients={clients}
              activeClientId={activeClientId || (clients.length > 0 ? clients[0].id : null)}
              setActiveClientId={setActiveClientId}
              onSendClientMessage={handleSendClientMessage}
              onSendHumanManualReply={handleSendHumanManualReply}
              onAddClient={handleAddClient}
            />
          )}

          {activeTab === 'crm' && (
            <CRMView
              clients={clients}
              onUpdateClientStage={handleUpdateClientStage}
              onUpdateClientNotes={handleUpdateClientNotes}
              onUpdateClientTags={handleUpdateClientTags}
              onUpdateClients={(updated) => {
                setClients(updated);
                saveStateToBackup({ clients: updated });
              }}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'broadcast' && (
            <BroadcastView
              clients={clients}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'audience' && (
            <AudienceView
              clients={clients}
              onNavigateTab={(tab, clientId) => {
                setActiveTab(tab);
                setActiveClientId(clientId);
              }}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'automation' && (
            <AutomationView
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              company={company}
              session={session}
              connection={connection}
              onUpdateCompany={(updated) => {
                const updatedComp = { ...company, ...updated };
                setCompany(updatedComp);
                saveStateToBackup({ company: updatedComp });
              }}
              onUpdateConnection={handleUpdateConnection}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'billing' && (
            <BillingView
              invoices={invoices}
              session={session}
              company={company}
              onUploadInvoiceProof={handleUploadInvoiceProof}
              onTriggerPlanSelect={handleTriggerPlanSelect}
            />
          )}

          {activeTab === 'supabase' && (
            <SupabaseView />
          )}

          {activeTab === 'admin' && session.role === 'admin' && (
            <AdminView
              invoices={invoices}
              logs={logs}
              onApproveInvoice={handleApproveInvoice}
              globalStats={globalStats}
            />
          )}
        </main>

        {/* Bottom Small Footer */}
        <footer className="bg-white border-t border-slate-200/70 p-4 text-center text-[11px] text-slate-400 font-mono">
          Suporte Técnico ZapAngola IA em Luanda: +244 923 121 098 • Supabase, PostgreSQL e Gemini API conectados
        </footer>
      </div>
    </div>
  );
}
