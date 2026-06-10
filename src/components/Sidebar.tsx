/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Trello, 
  Bot, 
  Workflow, 
  Megaphone, 
  Users, 
  UsersRound, 
  Zap, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  LogOut,
  Radio
} from 'lucide-react';
import { UserSession } from '../types';

interface SidebarProps {
  session: UserSession;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  whatsappStatus: 'disconnected' | 'connecting' | 'connected';
  companyName: string;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ 
  session, 
  activeTab, 
  setActiveTab, 
  onLogout, 
  whatsappStatus,
  companyName,
  isCollapsed,
  setIsCollapsed
}: SidebarProps) {

  const companyMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'Bate Papo ao vivo', icon: MessageSquare },
    { id: 'crm', label: 'Kanban', icon: Trello },
    { id: 'training', label: 'Atendimento (IA)', icon: Bot },
    { id: 'catalog', label: 'Fluxos de Conversa', icon: Workflow },
    { id: 'broadcast', label: 'Transmissão', icon: Megaphone },
    { id: 'audience', label: 'Audiência', icon: Users },
    { id: 'groups', label: 'Gerente de grupo', icon: UsersRound },
    { id: 'automation', label: 'Automação', icon: Zap },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const adminMenu = [
    { id: 'admin', label: 'Painel Admin SaaS', icon: Bot },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  const currentMenu = session.role === 'admin' ? adminMenu : companyMenu;

  return (
    <aside 
      className={`bg-white border-r border-slate-105 flex flex-col justify-between h-screen fixed top-0 left-0 z-30 transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`} 
      id="main-sidebar"
    >
      <div>
        
        {/* Upper Brand Info with collapsible trigger floating right border exactly like Screenshot 1 */}
        <div className="p-5.5 flex items-center justify-between relative border-b border-slate-50">
          
          {!isCollapsed ? (
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-[#0f172a] text-lg tracking-tight select-none flex items-center gap-1.5">
                Front<span className="text-[#00c09d]">zapp</span>
                <Radio className="w-4 h-4 text-[#00c09d] animate-pulse shrink-0" />
              </span>
            </div>
          ) : (
            <div className="text-center w-full flex justify-center">
              <Radio className="w-5 h-5 text-[#00c09d] animate-pulse" />
            </div>
          )}

          {/* Collapsible toggle sitting exactly centered on the right border line */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3.5 top-6 bg-white border border-slate-200/80 hover:border-[#00c09d]/40 rounded-full w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-700 active:scale-95 shadow-xs transition z-40 cursor-pointer"
            title={isCollapsed ? "Expandir menu" : "Ocultar menu"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>
        </div>

        {/* Navigation Item Links - No verbose tag headers, perfectly clean spacing */}
        <nav className="mt-5 px-3 space-y-1" id="sidebar-tabs-list">
          {currentMenu.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-[12.5px] font-bold transition-all duration-200 select-none cursor-pointer ${
                  isCollapsed ? 'justify-center' : 'justify-start'
                } ${
                  isActive 
                    ? 'bg-[#f4fbf9] text-[#00c09d] font-extrabold' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/70'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? 'text-[#00c09d]' : 'text-slate-400'}`} />
                {!isCollapsed && <span className="tracking-tight">{item.label}</span>}
              </button>
            );
          })}
        </nav>

      </div>

      {/* Minimalism Exit/Logout trigger aligned at bottom */}
      <div className="p-4 border-t border-slate-50">
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-2 border border-slate-200/80 hover:bg-red-50 text-slate-500 hover:text-red-650 transition text-[11px] font-bold py-2 rounded-xl cursor-pointer ${
            isCollapsed ? 'justify-center border-none' : 'justify-center'
          }`}
          title="Terminar Sessão"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" /> 
          {!isCollapsed && <span>Sair</span>}
        </button>
      </div>
    </aside>
  );
}
