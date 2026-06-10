/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bot, 
  MessageSquare, 
  ShieldCheck, 
  ArrowRight, 
  Check, 
  Sparkles, 
  LogIn, 
  Zap, 
  Smartphone, 
  Users, 
  TrendingUp, 
  X,
  CreditCard,
  ChevronDown,
  Plus,
  Minus,
  MessageCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  Workflow,
  HelpCircle,
  Share2,
  Layers,
  ArrowDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserSession, CompanyConfig } from '../types';

interface LandingViewProps {
  onLoginSuccess: (session: UserSession, companyDetails?: Partial<CompanyConfig>) => void;
}

export function LandingView({ onLoginSuccess }: LandingViewProps) {
  // Config Modal & Auth States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('evaristopaulocassoma00@gmail.com');
  const [password, setPassword] = useState('123456');
  const [companyName, setCompanyName] = useState('Ginga Fashion & Beleza');
  const [phone, setPhone] = useState('923456789');
  const [sector, setSector] = useState('Lojas & Salões de Beleza');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Pricing Interactive Model
  const [pricingWithIA, setPricingWithIA] = useState<boolean>(true);
  const [whatsappNumbers, setWhatsappNumbers] = useState<number>(1);

  // FAQ Accordion Toggles
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);

  // Flow Builder Interactive State (demo preview)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('node-inicio');

  // Megan AI Chat Simulator States
  const [demoInput, setDemoInput] = useState('');
  const [demoChat, setDemoChat] = useState<Array<{ sender: 'user' | 'bot'; text: string }>>([
    { sender: 'bot', text: 'Boa tarde Mari, como vai?\n\nAqui é a Megan, vi que você se cadastrou em nosso site, como posso ajudar?' }
  ]);
  const [isDemoTyping, setIsDemoTyping] = useState(false);

  // Authentication Handlers
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor preencha o e-mail e a palavra-passe.');
      return;
    }
    setError('');
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      if (isLogin) {
        if (email === 'admin@zapangola.ao' && password === 'admin123') {
          onLoginSuccess({
            email,
            role: 'admin',
            companyId: 'admin-main',
            plan: 'enterprise',
            isActive: true
          });
        } else {
          onLoginSuccess({
            email,
            role: 'company',
            companyId: 'ginga-company-001',
            plan: 'professional',
            isActive: true
          });
        }
      } else {
        if (!companyName || !phone) {
          setError('Por favor preencha o nome da sua empresa e o telefone.');
          return;
        }
        const purePhone = phone.replace(/\s+/g, '');
        if (!/^(91|92|93|94|95|99)\d{7}$/.test(purePhone)) {
          setError('O telefone fornecido não parece ser um de Angola válido (ex: 923456789).');
          return;
        }

        onLoginSuccess({
          email,
          role: 'company',
          companyId: `comp-${Date.now()}`,
          plan: 'basic',
          isActive: true
        }, {
          name: companyName,
          phone: `+244 ${phone}`,
          sector: sector,
          category: sector
        });
      }
      setShowAuthModal(false);
    }, 800);
  };

  const loadDemoAdmin = () => {
    setEmail('admin@zapangola.ao');
    setPassword('admin123');
    setIsLogin(true);
    setShowAuthModal(true);
  };

  // Chat Processing Logic
  const handleDemoSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoInput.trim()) return;

    const userMsg = demoInput.trim();
    setDemoChat(prev => [...prev, { sender: 'user', text: userMsg }]);
    setDemoInput('');
    setIsDemoTyping(true);

    setTimeout(() => {
      let botResponse = "";
      const lower = userMsg.toLowerCase();

      if (lower.includes('preço') || lower.includes('catálog') || lower.includes('produto') || lower.includes('roupa')) {
        botResponse = "Sim, temos peças fantásticas do catálogo oficial! O Vestido Tradicional Samakaka está por 18.500 KZ e o Esmalte Gel por 4.500 KZ. Gostaria de reservar para entrega em Luanda?";
      } else if (lower.includes('agend') || lower.includes('serviço') || lower.includes('unha') || lower.includes('salão')) {
        botResponse = "No salão temos Trançado Nagô (12.500 KZ) e Manicure Luanda Star (7.500 KZ). Qual o melhor período para agendarmos o seu horário?";
      } else if (lower.includes('pagar') || lower.includes('banco') || lower.includes('iban') || lower.includes('multicaixa')) {
        botResponse = "Disponibilizamos pagamentos seguros por TPA Multicaixa na loja em Talatona, transferência via Banco BAI, Unitel Money e Afrimoney.";
      } else {
        botResponse = "Perfeito! A nossa Megan IA aprende em segundos todas as regras do seu negócio e atende centenas de clientes ao mesmo tempo, direcionando para o suporte se precisarem de ajuda.";
      }

      setDemoChat(prev => [...prev, { sender: 'bot', text: botResponse }]);
      setIsDemoTyping(false);
    }, 900);
  };

  const faqItems = [
    {
      q: "Não sou bom com tecnologia. Como vou saber o que fazer?",
      a: "De forma alguma! Nossa equipe preparou tutoriais passo a passo ultra recomendados. A criação de fluxos inteligentes e o treinamento da inteligência artificial Megan são totalmente visuais e fáceis de configurar em minutos!"
    },
    {
      q: "Como consigo conectar meu WhatsApp ao ZapAngola?",
      a: "Assim como na versão desktop do WhatsApp Web, você simplesmente abre nossa console, gera o código QR dinâmico oferecido pela nossa API segura e realiza a leitura do ecrã com o telemóvel conectado."
    },
    {
      q: "Quantos números de WhatsApp consigo conectar na plataforma?",
      a: "Até a capacidade que seu plano permitir! Você pode aumentar facilmente o limite de números simultâneos em nossa calculadora integrada de planos, pagando pelo número adicional conforme crescer."
    },
    {
      q: "Meu computador precisa ficar ligado com o navegador aberto para o robô funcionar?",
      a: "Não! O ZapAngola opera 100% hospedado de forma segura na nuvem moderna. No momento em que você escaneia o WhatsApp, a automação com inteligência artificial funciona 24 horas por dia, 7 dias por semana, mesmo que seu telemóvel e computador estejam completamente desligados."
    },
    {
      q: "O que é um robô?",
      a: "É a junção de um agente inteligente de conversação livre de IA e de fluxos condicionais estruturados que você desenha. Ele conduz o cliente respondendo dúvidas, exibindo ofertas com preços e encaminhando links de pagamento automaticamente."
    },
    {
      q: "Quantos robôs ou fluxos de conversas posso criar?",
      a: "Ilícitos e ilimitados! Você pode estruturar quantos caminhos e ramificações de atendimento achar oportuno para organizar o funil do seu fluxo comercial."
    },
    {
      q: "Posso atender quantas pessoas com meus robôs?",
      a: "Sem barreiras de escala. O sistema processa múltiplos atendimentos paralelos ao mesmo tempo sem atrasos ou lentidão, escalando a visibilidade de vendas do seu salão de estética ou boutique."
    },
    {
      q: "O que são palavras chaves?",
      a: "São termos que disparam respostas rápidas predefinidas, redirecionamentos automáticos ou ativam a transição humana imediatamente (ex: 'atendente', 'reclamar', 'falar com gerente')."
    },
    {
      q: "Quantas pessoas podem atender no mesmo número pelo bate papo do ZapAngola?",
      a: "Toda a sua equipe! Nossa plataforma disponibiliza o recurso de multi-acesso, permitindo que vários consultores humanos façam login simultaneamente para gerenciar Atendimentos Pendentes no CRM."
    },
    {
      q: "Como terei acesso a biblioteca de robôs?",
      a: "Após realizar o login ou criar sua conta de avaliação, você poderá clonar modelos pré-treinados excelentes para o seu setor em apenas 1-Clique na consola administrativa."
    },
    {
      q: "Se eu não gostar, como eu cancelo?",
      a: "Sem travas ou contratos burocráticos. Você cancela seu plano mensal quando desejar com um simples botão no painel financeiro ou acionando o suporte."
    }
  ];

  // Pricing calculations
  const calculatePrice = (plan: 'starter' | 'pro') => {
    const isIA = pricingWithIA;
    const additionalCostPerNumber = isIA ? 97 : 57; // R$
    const additionalNumbers = Math.max(0, whatsappNumbers - 1);
    
    let basePriceReal = 0;
    if (plan === 'starter') {
      basePriceReal = isIA ? 277 : 147;
    } else {
      basePriceReal = isIA ? 357 : 247;
    }

    const totalReal = basePriceReal + (additionalNumbers * additionalCostPerNumber);
    // Kwanza Conversion (Approx rate: 1 BRL = 165 KZ or consistent SaaS ratio)
    const kwanzaPrice = totalReal * 165; 

    return {
      real: totalReal,
      kwanza: Math.round(kwanzaPrice / 100) * 100 // Round beautifully to nearest 100 KZ
    };
  };

  const starterPrice = calculatePrice('starter');
  const proPrice = calculatePrice('pro');

  const nodesInfo: Record<string, { title: string; desc: string }> = {
    'node-inicio': { title: 'Início do fluxo', desc: 'Este bloco marca o início do seu fluxo de entrada no sistema.' },
    'node-conteudo': { title: 'Conteúdo', desc: 'Edite textos, envie imagens animadas, documentos em PDF e mensagens com botões customizados.' },
    'node-menu': { title: 'Menu Dinâmico', desc: 'Apresenta sub-opções numéricas clássicas para guiar o cliente de forma rápida.' },
    'node-random': { title: 'Randomizador', desc: 'Distribui as mensagens automáticas entre diferentes variantes para simular toques naturais.' },
    'node-etiqueta': { title: 'Criador de Etiqueta', desc: 'Adiciona tags automaticamente no WhatsApp para rotular os clientes.' },
    'node-atraso': { title: 'Atraso Inteligente', desc: 'Insere uma pausa pensativa de 5 segundos simulando "digitando..." para maior humanização.' },
    'node-departamentos': { title: 'Distribuição Departamental', desc: 'Encaminha a conversa para o grupo correto de representantes humanos automaticamente.' },
    'node-remarketing': { title: 'Remarketing', desc: 'Inicia sequências táticas que reengajam automaticamente clientes que sumiram da negociação.' },
    'node-condicao': { title: 'Condição Inteligente', desc: 'Verifica decisões (ex: "Tem Comprovativo BAI?") a fim de bifurcar o rumo da conversação.' },
    'node-ia': { title: 'Treinador de IA', desc: 'Ativa o robô equipado de inteligência artificial Megan (Gemini) para conduzir respostas baseadas nas regras do seu salão ou loja.' },
  };

  return (
    <div className="min-h-screen bg-white text-[#0f172a] flex flex-col justify-between selection:bg-[#00a884] selection:text-white font-sans antialiased" id="landing-page">
      
      {/* 1. HEADER (BARRA DE NAVEGAÇÃO) */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#f1f5f9] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand matching mockup styling */}
          <div className="flex items-center gap-2">
            <div className="bg-[#00a884] p-1.5 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-baseline">
                <span className="font-display text-xl font-extrabold tracking-tight text-[#0f172a]">
                  Front<span className="text-[#00a884]">zapp</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400 ml-1 bg-slate-50 border border-slate-100 px-1 rounded">ANGOLA</span>
              </div>
            </div>
          </div>

          {/* Navigation Links centered */}
          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-semibold text-slate-600">
            <a href="#features" className="hover:text-[#00a884] transition-colors">Funções</a>
            <a href="#how-it-works" className="hover:text-[#00a884] transition-colors">Visual Builder</a>
            <a href="#pricing" className="hover:text-[#00a884] transition-colors">Planos</a>
            <a href="#megan-ia" className="hover:text-[#00a884] transition-colors">Atendente Megan</a>
            <a href="#faq" className="hover:text-[#00a884] transition-colors">Perguntas Frequentes</a>
          </nav>

          {/* Action Access items */}
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => loadDemoAdmin()}
              className="text-[11px] text-[#00a884] border border-[#e6f7f3] bg-[#f0fde8]/45 hover:bg-[#00a884]/10 transition-all font-mono px-3 py-1.5 rounded-full hidden sm:flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Demo Admin
            </button>
            
            <button 
              type="button"
              onClick={() => { setIsLogin(true); setError(''); setShowAuthModal(true); }}
              className="text-slate-600 hover:text-[#00a884] text-xs font-bold px-3 py-2 transition"
            >
              Entrar
            </button>

            <button 
              type="button"
              onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
              className="bg-[#00a884] hover:bg-[#008f6f] text-white font-bold px-4 py-2 rounded-full text-xs transition shadow-sm cursor-pointer"
            >
              Criar Robô
            </button>
          </div>

        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-white py-16 lg:py-24 px-6">
        
        {/* Subtle geometric circles in bg */}
        <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] bg-[#00a884]/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center relative z-10">
          
          {/* Left Column Text & Headlines */}
          <div className="lg:col-span-6 space-y-6 text-left">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#e6f7f3] border border-[#c1ede2] rounded-full text-[#009e74] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#009e74]" /> Automação de verdade com IA no WhatsApp
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#0f172a] leading-[1.12]">
              Nunca foi tão fácil criar <span className="text-[#00a884]">automações milionárias</span>, e agora, sua <span className="text-[#001f3f] underline decoration-[#00a884] decoration-wavy">IA também vende por você</span>.
            </h1>

            <p className="text-slate-500 text-sm sm:text-base leading-relaxed font-sans max-w-xl">
              Esqueça o atendimento manual. Com o Frontzapp / ZapAngola, você cria fluxos dinâmicos em minutos e deixa sua inteligência artificial qualificar contatos, agendar serviços e fechar vendas sozinha, diretamente no WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                className="bg-[#00a884] hover:bg-[#008f6f] text-white font-extrabold text-sm px-7 py-4 rounded-full shadow-lg shadow-[#00a884]/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                Contratar Plano! <ArrowRight className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                className="bg-white hover:bg-slate-50 text-[#00a884] font-bold text-sm px-6 py-4 rounded-full border border-[#cbd5e1] transition-all flex items-center justify-center"
              >
                Teste grátis
              </button>
            </div>

            {/* Micro Badges for credibility */}
            <div className="pt-4 flex items-center gap-6 border-t border-slate-100">
              <div>
                <span className="block font-black text-lg text-slate-800">100% Cloud</span>
                <span className="text-[11px] text-slate-400 font-medium">WhatsApp sempre ligado</span>
              </div>
              <div className="h-6 w-px bg-slate-200"></div>
              <div>
                <span className="block font-black text-lg text-slate-800">BAI / Multicaixa</span>
                <span className="text-[11px] text-slate-400 font-medium">Cobranças Automatizadas</span>
              </div>
              <div className="h-6 w-px bg-slate-200"></div>
              <div>
                <span className="block font-black text-lg text-slate-800">Unitel Money</span>
                <span className="text-[11px] text-slate-400 font-medium">Integrações locais</span>
              </div>
            </div>

          </div>

          {/* Right Column: Phone Mockup illustration (As requested by Frontzapp layout) */}
          <div className="lg:col-span-6 relative">
            <div className="absolute inset-0 bg-[#00a884]/10 rounded-full blur-3xl shrink-0"></div>
            
            <div className="relative flex items-center justify-center">
              
              {/* Outer orbit nodes simulating flow components */}
              <div className="absolute left-[-20px] top-[25%] bg-white border border-slate-100 rounded-xl px-3 py-2 shadow-sm flex items-center gap-1.5 z-20 hover:scale-105 transition">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                <span className="text-xs font-semibold text-slate-700">Atendente ia</span>
              </div>

              <div className="absolute right-[-10px] top-[15%] bg-white border border-slate-100 rounded-xl px-3 py-2 shadow-sm flex items-center gap-1.5 z-20 hover:scale-105 transition">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-xs font-semibold text-slate-700">Gerente de grupos</span>
              </div>

              <div className="absolute left-[-30px] bottom-[30%] bg-white border border-slate-100 rounded-xl px-3 py-2 shadow-sm flex items-center gap-1.5 z-20 hover:scale-105 transition">
                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                <span className="text-xs font-semibold text-slate-700">Remarketing Inteligente</span>
              </div>

              <div className="absolute right-[-20px] bottom-[20%] bg-white border border-slate-150 rounded-xl px-3 py-2 shadow-sm flex items-center gap-1.5 z-20 hover:scale-105 transition">
                <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                <span className="text-xs font-semibold text-slate-700">CRM Kanban</span>
              </div>

              {/* Central mobile mockup device */}
              <div className="w-[280px] sm:w-[310px] bg-slate-900 rounded-[40px] p-2.5 shadow-2xl border-4 border-slate-700">
                <div className="bg-white rounded-[32px] overflow-hidden h-[540px] flex flex-col justify-between text-xs font-sans">
                  
                  {/* Top Mobile Bar */}
                  <div className="bg-slate-50 border-b border-slate-100 py-3 px-4 flex items-center justify-between">
                    <span className="font-semibold text-slate-700 font-mono">Frontzapp Mobile</span>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-emerald-550 rounded-full"></span>
                      <span className="text-[10px] text-emerald-400 font-bold font-mono">100% ONLINE</span>
                    </div>
                  </div>

                  {/* Inner dynamic content of mobile */}
                  <div className="p-4 flex-grow space-y-4 overflow-y-auto">
                    
                    {/* Header stat block inside mock */}
                    <div className="bg-[#f8fafc] border border-slate-100 p-3.5 rounded-xl space-y-1">
                      <span className="text-slate-400 text-[9px] block uppercase font-mono tracking-wider">Estatísticas por período</span>
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm font-extrabold text-[#0f172a]">Atendimento IA</span>
                        <span className="text-[10px] text-[#00a884] font-semibold font-mono animate-pulse">98.5% Resolvido</span>
                      </div>
                      
                      {/* SVG Mini Trend-up Chart */}
                      <div className="pt-2">
                        <svg className="w-full h-12 text-[#00a884]" viewBox="0 0 100 30" fill="none">
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00a884" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#00a884" stopOpacity="0.0" />
                          </linearGradient>
                          <path d="M0,25 Q15,10 30,18 T60,5 T90,2 T100,10" fill="url(#chartGradient)" />
                          <path d="M0,25 Q15,10 30,18 T60,5 T90,2 T100,10" stroke="#00a884" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </div>
                    </div>

                    {/* Chat Bubble Simulation */}
                    <div className="space-y-2 text-[10px]">
                      <div className="bg-slate-100 rounded-xl p-2.5 text-left text-slate-700 max-w-[85%]">
                        Olá, tem horário para trançado às 14h de sábado?
                      </div>

                      <div className="bg-[#e6f7f3] text-[#052e16] rounded-xl p-2.5 text-left border border-[#c1ede2] self-end max-w-[85%] shadow-sm ml-auto">
                        <span className="font-extrabold text-[#00a884] block mb-0.5">Megan IA:</span>
                        Olá! Sim, temos o horário das 14h disponível para Trançado Nagô. Deseja efetuar a reserva via Unitel Money?
                      </div>
                    </div>

                  </div>

                  {/* Bottom Mobile Action */}
                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-slate-400">
                    <span className="text-[10px]">Atendimentos realizados hoje</span>
                    <span className="font-extrabold text-slate-800">147</span>
                  </div>

                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 3. CHALLENGES GRID SECTION (PINE GREEN BAND) */}
      <section className="bg-[#071d1f] py-16 px-6 text-white relative overflow-hidden">
        
        <div className="max-w-6xl mx-auto space-y-12 relative z-10 text-center">
          
          <div className="max-w-3xl mx-auto space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              Você tem algum desses desafios na sua empresa?
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Não se sinta frustrado. Quase todas as equipes pecam no atendimento rápido por falta de suporte inteligente.
            </p>
          </div>

          {/* Grid matching exact details with Red Cross icons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 text-left text-sm max-w-4xl mx-auto">
            
            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Atendimento lento e ineficiente</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Perda de clientes por falta de respostas</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Vários números de WhatsApp concorrentes</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Time de atendimento cansado & desmotivado</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Dificuldades constantes para bater metas</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Conversas duplicadas no time comercial</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Péssimas experiências relatadas por clientes</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Custo elevado para ampliar a folha comercial</span>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] p-3 rounded-xl transition">
              <span className="w-5.5 h-5.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-xs">✕</span>
              <span className="text-slate-200">Dificuldade séria de escalar canais físicos</span>
            </div>

          </div>

          {/* Centered green point down badge pointer matching screenshot */}
          <div className="flex justify-center pt-4">
            <a href="#how-it-works" className="w-10 h-10 rounded-full bg-[#00a884] text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all">
              <ArrowDown className="w-5 h-5 text-white animate-bounce" />
            </a>
          </div>

        </div>
      </section>

      {/* 4. VISUAL BUILDER FLOW-CHART SHOWCASE ("Dê adeus às extensões instáveis...") */}
      <section id="how-it-works" className="py-16 px-6 bg-[#f8fafc] border-b border-slate-100">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <span className="text-[11px] uppercase font-bold text-[#00a884] font-mono tracking-wider bg-[#00a884]/10 px-2.5 py-1 rounded">Construtor de Fluxo</span>
            <h2 className="text-2xl sm:text-3.5xl font-extrabold text-[#0f172a] font-display">
              Crie diagramas inteligentes de atendimento no WhatsApp
            </h2>
            <p className="text-slate-600 text-[13px] sm:text-sm leading-relaxed">
              Dê adeus às extensões instáveis e plataformas limitadas. Com o **Frontzapp**, você cria fluxos inteligentes, envia áudios e mídias estruturadas com facilidade, e ainda tem uma IA vendendo por você todos os dias, <strong className="text-slate-800">a escolha ideal para escalar o atendimento e multiplicar suas vendas.</strong>
            </p>
          </div>

          {/* Interactive Flow Diagram Board Mockup */}
          <div className="bg-[#e6f7f3]/50 border border-[#bce8dd]/60 rounded-3xl p-6 md:p-8 shadow-inner transition-all relative overflow-hidden">
            
            {/* Grid Pattern in bg */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#c1ede2_1px,transparent_1px),linear-gradient(to_bottom,#c1ede2_1px,transparent_1px)] bg-[size:24px_24px] opacity-15 pointer-events-none"></div>

            <div className="grid lg:grid-cols-12 gap-8 relative z-10">
              
              {/* Left hand: Interactive node list selectors */}
              <div className="lg:col-span-5 space-y-4">
                <span className="text-[10px] uppercase font-bold text-emerald-800 font-mono tracking-wide block">Gatilhos do Seu Fluxo</span>
                
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.entries(nodesInfo).map(([id, info]) => {
                    const isSelected = selectedNodeId === id;
                    return (
                      <button
                        key={id}
                        onClick={() => setSelectedNodeId(id)}
                        className={`text-left p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-[#00a884] text-white border-[#009e74] shadow-md scale-102 font-bold' 
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-[#00a884]'}`}></div>
                          <span>{info.title}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Info detailing panel */}
                {selectedNodeId && nodesInfo[selectedNodeId] && (
                  <div className="bg-white border border-[#bce8dd] p-4 rounded-xl shadow-xs space-y-1.5 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#00a884] uppercase font-mono block">Elemento Selecionado</span>
                      <Workflow className="w-4 h-4 text-[#00a884]" />
                    </div>
                    <h5 className="font-bold text-slate-800 text-xs">{nodesInfo[selectedNodeId].title}</h5>
                    <p className="text-slate-500 text-[11.5px] leading-relaxed">{nodesInfo[selectedNodeId].desc}</p>
                  </div>
                )}
              </div>

              {/* Right hand: Schematic flow chart path mockup mimicking screenshot perfectly */}
              <div className="lg:col-span-7 flex flex-col justify-center items-center bg-white border border-[#c1ede2]/50 rounded-2xl p-6 shadow-sm min-h-[300px]">
                
                <div className="w-full flex justify-between items-center max-w-lg mb-8 relative">
                  
                  {/* Connection Line */}
                  <div className="absolute top-[28px] left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-[#00a884] pointer-events-none z-0"></div>

                  {/* Node 1: Início */}
                  <div className={`p-4 rounded-xl border-2 bg-slate-50 w-[140px] text-center z-10 transition-all ${selectedNodeId === 'node-inicio' ? 'border-[#00a884] bg-[#e6f7f3] shadow-md scale-105' : 'border-slate-150'}`}>
                    <span className="text-[9px] font-mono text-[#00a884] block font-bold leading-none mb-1">Passo 1</span>
                    <span className="text-[11px] font-extrabold text-slate-800 block">Início</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Entrada Usuária</span>
                  </div>

                  {/* Connection Pulse Anchor */}
                  <div className="w-6 h-6 rounded-full bg-[#00a884]/20 border border-[#00a884] flex items-center justify-center animate-ping z-10 shrink-0">
                    <Plus className="w-3.5 h-3.5 text-[#00a884]" />
                  </div>

                  {/* Node 2: Dynamic Block */}
                  <div className={`p-4 rounded-xl border-2 bg-slate-50 w-[160px] text-center z-10 transition-all ${['node-conteudo', 'node-menu', 'node-ia', 'node-condicao', 'node-remarketing'].includes(selectedNodeId || '') ? 'border-[#00a884] bg-[#e6f7f3] shadow-md scale-105' : 'border-slate-150'}`}>
                    <span className="text-[9px] font-mono text-[#00a884] block font-bold leading-none mb-1">Ação Inteligente</span>
                    <span className="text-[11px] font-extrabold text-slate-800 block truncate">{selectedNodeId ? nodesInfo[selectedNodeId]?.title : 'Condição de Fluxo'}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Executa decisão</span>
                  </div>

                </div>

                <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 justify-center">
                  <CheckCircle2 className="w-4 h-4 text-[#00a884]" /> Clique nos gatilhos da esquerda para simular as conexões lógicas!
                </span>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 5. MULTI-FEATURES SPLIT VERTICAL SECTION */}
      <section id="features" className="py-20 px-6 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12">
          
          {/* Left Column Sticky text */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 lg:h-fit text-left">
            <span className="text-xs font-bold text-[#00a884] font-mono uppercase bg-[#00a884]/10 px-3 py-1 rounded-full">FIM DAS LIMITAÇÕES</span>
            <h2 className="font-display text-3xl sm:text-4.5xl font-extrabold text-[#0f172a] leading-tight">
              Não é só mais uma “ferramenta de WhatsApp”. <span className="text-[#00a884]">É o fim das limitações.</span>
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Vamos te entregar a ferramenta de automações com WhatsApp mais completa do mercado angolano e brasileiro, com uma facilidade de uso verdadeiramente incrível.
            </p>
            <div>
              <button
                onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                className="bg-[#00a884] hover:bg-[#008f6f] text-white font-extrabold text-xs px-6 py-3.5 rounded-full transition shadow-md shrink-0 cursor-pointer"
              >
                Contratar Agora!
              </button>
            </div>
          </div>

          {/* Right Column giant numerical list cards */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* list card 1 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">01</span>
              <h4 className="font-display text-lg font-bold text-slate-800">Multi-WhatsApp e Multi-Acessos</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                Tenha vários números operando na mesma conta. Cada um com seu fluxo independente, seus leads, seus funis de CRM, e webhooks, ou prefira unificar tudo de forma centralizada! Você quem escolhe manter divididos os canais de atendimento ou operar em equipa integrada.
              </p>
            </div>

            {/* list card 2 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">02</span>
              <h4 className="font-display text-lg font-bold text-slate-800">Disparos em massa</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                Chega de campanhas complexas sem feedback. Dispare campanhas e fluxos de remarketing direcionados com fotos, áudios convertidos em tempo real na nuvem, vídeos ou PDFs anexados para o seu público em Angola de forma rápida em 1-Clique.
              </p>
            </div>

            {/* list card 3 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">03</span>
              <h4 className="font-display text-lg font-bold text-slate-800">Construtor de Fluxos Inteligente</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                Crie fluxos otimizados com gatilhos automáticos, respostas condicionais baseadas em decisões e prazos inteligentes. Projete a identidade da sua boutique por meio do construtor gráfico sem escrever código.
              </p>
            </div>

            {/* list card 4 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">04</span>
              <h4 className="font-display text-lg font-bold text-[#00a884]">IA Treinada para Vender no seu Lugar</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                A Megan, nossa inteligência artificial dedicada, trabalha 24 horas por dia, 7 dias por semana, sem cansaço. Você simplesmente cola a história da sua empresa, preços e cardápios e ela responde fluentemente a todas as perguntas sobre o catálogo.
              </p>
            </div>

            {/* list card 5 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">05</span>
              <h4 className="font-display text-lg font-bold text-slate-800">Rastreamento de Anúncio</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                Capture automaticamente o ID do anúncio do Facebook/Instagram Meta que trouxe o cliente e direcione fluxos segmentados para otimizar as taxas de conversão de anúncios pagos.
              </p>
            </div>

            {/* list card 7 */}
            <div className="bg-slate-50/50 hover:bg-[#e6f7f3]/30 border border-slate-100 rounded-3xl p-6 sm:p-8 space-y-3 transition-all relative overflow-hidden group">
              <span className="text-[#00a884]/15 font-display text-4xl sm:text-5xl font-black absolute right-6 top-6 sm:right-8 sm:top-8 select-none group-hover:scale-110 transition">07</span>
              <h4 className="font-display text-lg font-bold text-slate-800">100% em nuvem + App mobile</h4>
              <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed max-w-md">
                Use perfeitamente no PC, portátil ou smartphone de qualquer lugar. Toda a operação funciona sincronizada garantindo total liberdade e alta velocidade.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 6. INTEGRATIONS ORBIT SCHEMATIC */}
      <section className="py-16 px-6 bg-[#f8fafc] border-b border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-4 text-left">
            <span className="text-[11px] uppercase font-bold text-[#00a884] font-mono tracking-wider bg-emerald-100/50 px-2 rounded">API UNIFICADA</span>
            <h2 className="text-2xl sm:text-3.5xl font-extrabold text-[#0f172a] font-display">
              Integrações com as principais plataformas do mercado.
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-sans">
              Troque informações livremente com as suas ferramentas preferidas do marketing digital e consiga muito mais sucesso ao converter suas vendas através do WhatsApp. Envie dados para planilhas da Google e gerencie o estoque automaticamente.
            </p>
          </div>

          {/* Integration orbit visualizer mock */}
          <div className="relative flex items-center justify-center h-[280px]">
            <div className="absolute w-[240px] h-[240px] border border-slate-200/50 rounded-full animate-spin [animation-duration:40s]"></div>
            <div className="absolute w-[180px] h-[180px] border border-slate-200/50 rounded-full animate-spin [animation-duration:20s] reverse"></div>
            
            {/* Center Node representing App */}
            <div className="absolute w-14 h-14 rounded-2xl bg-[#00a884] text-white flex items-center justify-center shadow-lg font-display font-black text-xs z-10 scale-110">
              Zap
            </div>

            {/* Orbit satellite icons representing platforms */}
            <div className="absolute top-[10%] left-[20%] bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 shadow-sm text-[10px] font-bold text-slate-700">
              Hotmart
            </div>
            <div className="absolute bottom-[20%] left-[10%] bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 shadow-sm text-[10px] font-bold text-slate-700 font-mono">
              BAI API
            </div>
            <div className="absolute top-[40%] right-[10%] bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 shadow-sm text-[10px] font-bold text-[#00a884]">
              Webhooks
            </div>
            <div className="absolute bottom-[10%] right-[20%] bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 shadow-sm text-[10px] font-bold text-slate-700 font-sans">
              Google Sheets
            </div>

          </div>

        </div>
      </section>

      {/* 7. CHECKMARKS USER PROFILES & BENEFITS */}
      <section className="py-20 px-6 bg-white border-b border-[#f1f5f9]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column Dashboard earnings visual mockup */}
          <div className="lg:col-span-6 relative">
            <div className="absolute inset-0 bg-emerald-100 rounded-2xl blur-3xl pointer-events-none opacity-50"></div>
            
            <div className="relative bg-slate-900 rounded-3xl p-5 shadow-2xl space-y-4">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span className="text-xs font-mono font-bold text-slate-300">Resumo de Vendas Ativas</span>
                </div>
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-900 px-2 py-0.5 rounded">HOJE</span>
              </div>

              {/* Simulated Stats Grid */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">Pedidos Concluídos</span>
                  <span className="text-lg font-extrabold text-white">R$ 50.485,02</span>
                  <span className="text-[10px] text-emerald-400 block">+14% vs ontem</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">LTV Médio Luanda</span>
                  <span className="text-lg font-extrabold text-[#00a884]">7.500 KZ</span>
                  <span className="text-[10px] text-slate-400 block">Estável</span>
                </div>
              </div>

              <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-850 text-slate-400 text-[11px] text-center">
                Atendimentos fluídos gerados automaticamente via IA Megan.
              </div>

            </div>
          </div>

          {/* Right Column Checklists with customizable checklist items matching screenshot */}
          <div className="lg:col-span-6 text-left space-y-6">
            
            <div className="space-y-2">
              <span className="text-xs font-bold font-mono text-[#00a884] uppercase">Se Adapta Perfeitamente</span>
              <h3 className="font-display text-2xl sm:text-3.5xl font-extrabold text-[#0f172a] tracking-tight">
                Para quem foi desenvolvido o ZapAngola / Frontzapp?
              </h3>
            </div>

            <div className="space-y-3.5">
              
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É infoprodutor e quer aumentar a conversão no 1-a-1</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É vendedor e quer atender + pessoas com + velocidade</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É afiliado e precisa de estrutura para escalar e converter</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É microempresário (lojas, salões, estética) e quer atendimento profissional</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É agência e quer centralizar e unificar a operação dos clientes</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-[#00a884]/15 text-[#00a884] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">É empreendedor digital e se cansou de soluções mequetrefes ou instáveis</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 8. REMARKETING SECTION INTRO */}
      <section className="py-16 px-6 bg-[#f8fafc] border-b border-slate-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          
          <div className="text-left space-y-4">
            <span className="text-xs font-bold text-[#00a884] font-mono uppercase bg-[#00a884]/10 px-3 py-1 rounded-full">Ofertas Estratégicas</span>
            <h2 className="font-display text-3xl font-extrabold text-[#0f172a]">
              Remarketing inteligente
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed font-sans">
              Crie uma sequência de ofertas estratégicas para seu cliente e fature muito mais, sem precisar de mais investimentos em anúncios. <strong>Aumentando seu LTV faturando muito mais com o mesmo cliente.</strong>
            </p>
          </div>

          {/* Remarketing workflow mockup panel */}
          <div className="bg-white border border-slate-150 p-6 rounded-3xl shadow-sm space-y-4 text-xs max-w-md mx-auto text-left">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <span className="font-bold text-slate-800">Agenda de Relacionamento</span>
              <span className="text-[#00a884] bg-[#e6f7f3] border border-[#c1ede2] px-2 py-0.5 rounded font-mono font-bold">100% AUTOMÁTICO</span>
            </div>

            <div className="bg-[#f8fafc] p-3 rounded-xl space-y-1.5 border border-slate-100">
              <span className="text-slate-400 text-[10px] font-mono block">Quando iniciar o fluxo de mensagens?</span>
              <div className="flex gap-2">
                <span className="bg-[#00a884] text-white px-2.5 py-1 rounded-lg font-bold">Imediatamente</span>
                <span className="bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg">Atraso: 3 Minutos</span>
              </div>
            </div>

            <div className="space-y-1.5 font-sans">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Remarketing enviado se "Não efetuou transferência BAI"</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-500 italic">
                "Olá! Passando para lembrar que seu horário de Manicure Luanda está reservado no salão. Posso confirmar?"
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 9. STATS CIRCLES (DARK OLIVE BACKGROUND BAND) */}
      <section className="bg-[#051415] py-20 px-6 text-white text-center">
        <div className="max-w-6xl mx-auto space-y-16">
          
          <div className="grid lg:grid-cols-2 gap-8 items-center text-left max-w-4xl mx-auto">
            <div>
              <h3 className="font-display text-2.5xl sm:text-3.5xl font-extrabold leading-tight text-white">
                Por que o <span className="text-[#00a884]">Frontzapp</span> é a escolha definitiva para quem vende no WhatsApp?
              </h3>
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed font-sans">
                Somos a ferramenta mais fácil para criar automação com IA e atendimento inteligente via WhatsApp. Criamos um sistema que automatiza de verdade, sem gambiarra, sem complicação, e o melhor: com você no controle perfeito.
              </p>
            </div>
          </div>

          {/* Three percentage circular designs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            
            {/* Stat Circle 1 */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                {/* SVG circular track */}
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" stroke="#0f2b2d" strokeWidth="8" fill="transparent" />
                  <circle cx="56" cy="56" r="46" stroke="#00a884" strokeWidth="8" strokeDasharray="289" strokeDashoffset={289 * (1 - 0.47)} strokeLinecap="round" fill="transparent" />
                </svg>
                <span className="text-2xl font-black text-white font-display">47%</span>
              </div>
              <div className="text-center space-y-1">
                <h5 className="text-sm font-bold text-white">Aumento na conversão</h5>
                <p className="text-slate-500 text-[11px] font-sans leading-snug">Atendimentos rápidos e focados aumentam compras impulsivas no WhatsApp.</p>
              </div>
            </div>

            {/* Stat Circle 2 */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" stroke="#0f2b2d" strokeWidth="8" fill="transparent" />
                  <circle cx="56" cy="56" r="46" stroke="#00a884" strokeWidth="8" strokeDasharray="289" strokeDashoffset={289 * (1 - 0.62)} strokeLinecap="round" fill="transparent" />
                </svg>
                <span className="text-2xl font-black text-white font-display">62%</span>
              </div>
              <div className="text-center space-y-1">
                <h5 className="text-sm font-bold text-white">Redução de custos</h5>
                <p className="text-slate-500 text-[11px] font-sans leading-snug">Sua inteligência artificial atende milhares de leads sem precisar expandir salários.</p>
              </div>
            </div>

            {/* Stat Circle 3 */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" stroke="#0f2b2d" strokeWidth="8" fill="transparent" />
                  <circle cx="56" cy="56" r="46" stroke="#00a884" strokeWidth="8" strokeDasharray="289" strokeDashoffset={289 * (1 - 0.94)} strokeLinecap="round" fill="transparent" />
                </svg>
                <span className="text-2xl font-black text-white font-display">94%</span>
              </div>
              <div className="text-center space-y-1">
                <h5 className="text-sm font-bold text-white">Autonomia automática</h5>
                <p className="text-slate-500 text-[11px] font-sans leading-snug">Respostas perfeitas de dúvidas frequentes sem precisar de intervenção manual humana.</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 10. REAL-TIME MEGAN CHAT SIMULATOR (HIGH FIDELITY WORKFLOW INTERACTION) */}
      <section id="megan-ia" className="py-20 px-6 bg-white border-b border-[#f1f5f9]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 text-left space-y-5">
            <span className="text-[#00a884] font-bold text-xs uppercase font-mono bg-[#00a884]/10 px-2.5 py-1 rounded">Experimente Agora</span>
            <h2 className="font-display text-2xl sm:text-3.5xl font-extrabold text-[#0f172a] leading-tight">
              Apresentamos Megan, a assistente oficial do seu negócio
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
              Desenvolvemos este painel para você testar como a Megan compreende pedidos complexos, preços em Kwanzas e opções de transferências bancárias na velocidade da luz. Escreva termos naturais e veja as respostas ágeis.
            </p>

            {/* Micro Quick Ask buttons */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2 text-xs text-slate-600">
              <strong className="text-slate-800 block text-xs">Perguntas Rápidas Sugeridas:</strong>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setDemoInput('Qual o preço do Vestido Samakaka?')}
                  className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer text-slate-700"
                >
                  👗 Preço do Vestido
                </button>
                <button 
                  onClick={() => setDemoInput('Quais formas de pagamento vocês aceitam?')}
                  className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer text-slate-700"
                >
                  💳 Formas de Pagamento
                </button>
                <button 
                  onClick={() => setDemoInput('Como agendo um cabelo e manicure?')}
                  className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer text-slate-700"
                >
                  💅 Agendar Beleza
                </button>
              </div>
            </div>
          </div>

          {/* Light styled WhatsApp UI mockup Chat Panel */}
          <div className="lg:col-span-7">
            <div className="bg-white border-4 border-slate-100 rounded-3xl overflow-hidden shadow-xl flex flex-col h-[400px] text-xs">
              
              <div className="bg-[#00a884] p-4 flex items-center justify-between text-white shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm shrink-0">
                    M
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-sm leading-none flex items-center gap-1">
                      Megan <span className="bg-emerald-950/20 text-[9px] px-1.5 py-0.5 rounded text-white font-mono font-bold leading-none uppercase">Atendente IA</span>
                    </h4>
                    <span className="text-[10px] text-emerald-100 font-mono">Responde no mesmo instante</span>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <span className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></span>
                </div>
              </div>

              {/* Chat Canvas messages */}
              <div className="p-4 flex-grow overflow-y-auto bg-[#efeae2] space-y-3 flex flex-col scrollbar-thin">
                {demoChat.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`max-w-[80%] rounded-xl px-3 py-2 leading-relaxed shadow-xs text-left ${
                      msg.sender === 'user' 
                        ? 'bg-[#d9fdd3] text-slate-800 self-end rounded-tr-none' 
                        : 'bg-white text-slate-700 self-start rounded-tl-none font-sans border border-slate-200/50'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed text-[12px]">{msg.text}</p>
                  </div>
                ))}

                {isDemoTyping && (
                  <div className="text-slate-500 font-mono text-[9px] self-start bg-white/70 px-3 py-1.5 rounded-lg shadow-xs">
                    Megan está digitando respostas ágeis...
                  </div>
                )}
              </div>

              {/* Form trigger sender */}
              <form onSubmit={handleDemoSend} className="bg-slate-50 border-t border-slate-150 p-3 flex gap-2.5">
                <input
                  type="text"
                  value={demoInput}
                  onChange={(e) => setDemoInput(e.target.value)}
                  placeholder="Faça uma pergunta sobre serviços ou preços..."
                  className="bg-white flex-grow border border-slate-200 rounded-full px-4 py-2.5 text-xs focus:outline-none focus:border-[#00a884] font-sans transition text-slate-800 shadow-inner"
                />
                <button
                  type="submit"
                  className="bg-[#00a884] hover:bg-[#008f6f] text-white font-bold px-4 py-2 rounded-full transition cursor-pointer shrink-0"
                >
                  Enviar
                </button>
              </form>

            </div>
          </div>

        </div>
      </section>

      {/* 11. PRICING SECTIONS with interactive sliders */}
      <section id="pricing" className="py-20 px-6 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto space-y-12 text-center">
          
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="text-[11px] uppercase font-bold text-[#00a884] font-mono tracking-wider bg-emerald-150 px-2.5 py-1 rounded">PLANOS E CONFIGURAÇÃO</span>
            <h2 className="font-display text-3xl sm:text-4.5xl font-extrabold text-[#0f172a]">
              Planos e preços sob sua medida
            </h2>
            <p className="text-slate-600 text-sm font-sans">
              Selecione o plano desejado e configure a quantidade ideal de canais conectados que o seu salão ou boutique precisa.
            </p>
          </div>

          {/* Green Notice Badge mimicking screenshot */}
          <div className="inline-flex max-w-2xl items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold leading-normal text-left">
            <span className="bg-emerald-950 text-emerald-400 font-mono font-bold px-1.5 py-0.5 rounded text-[10px]">RECOMENDADO</span>
            <span>OBS: O Teste Gratuito de 7 dias é Válido apenas nos planos SEM INTELIGÊNCIA ARTIFICIAL.</span>
          </div>

          {/* Selector pills: Com IA vs Sem IA */}
          <div className="flex justify-center items-center gap-3 pt-4">
            <button
              onClick={() => setPricingWithIA(true)}
              className={`px-5 py-2.5 rounded-full font-bold text-xs transition cursor-pointer border ${
                pricingWithIA 
                  ? 'bg-slate-900 border-slate-905 text-white shadow-sm' 
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              Com IA
            </button>
            <button
              onClick={() => setPricingWithIA(false)}
              className={`px-5 py-2.5 rounded-full font-bold text-xs transition cursor-pointer border ${
                !pricingWithIA 
                  ? 'bg-slate-900 border-slate-905 text-white shadow-sm' 
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              Sem IA
            </button>
          </div>

          {/* Interactive slider for WhatsApp quantity numbers */}
          <div className="max-w-md mx-auto bg-slate-50 border border-slate-150 p-6 rounded-2xl text-left space-y-3 shadow-xs">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
              <span>Nºs de WhatsApp desejados:</span>
              <span className="text-[#00a884] font-extrabold font-mono text-sm bg-white border border-slate-200 px-3 py-1 rounded">
                Até {whatsappNumbers} número{whatsappNumbers > 1 ? 's' : ''}
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              value={whatsappNumbers}
              onChange={(e) => setWhatsappNumbers(parseInt(e.target.value))}
              className="w-full accent-[#00a884] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
            
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>Min: 1 número</span>
              <span>Max: 10 números</span>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>Custo do nº adicional:</span>
              <span>R$ {pricingWithIA ? '97,00' : '57,00'} /mês</span>
            </div>
          </div>

          {/* Plan Cards List matching exact text in screen screenshot */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto pt-6 text-left">
            
            {/* Plan 1: IA Starter */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-[#00a884]/30 hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="font-display font-extrabold text-slate-800 text-lg">IA Starter</h4>
                  <p className="text-slate-400 text-xs font-sans">Perfeito para quem está iniciando suas automações.</p>
                </div>

                <div className="py-2 border-y border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-black text-2.5xl text-slate-900">R$ {starterPrice.real}</span>
                    <span className="text-slate-400 text-xs">/mês</span>
                  </div>
                  <span className="text-[11px] text-[#00a884] font-mono font-bold block mt-1 hover:underline">
                    ~ {starterPrice.kwanza.toLocaleString()} KZ /mês
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-500 pt-2 font-sans">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>{whatsappNumbers} Número conectado</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Acesso ao painel de controle simples</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Chat integrado comercial</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Envia mensagens em massa</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Chatbots limitados para fluxos</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Até 15.000 Webhooks simultâneos</span></div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                  className="w-full text-center bg-transparent border border-slate-300 hover:border-[#00a884] text-slate-700 hover:text-[#00a884] font-bold py-2.5 px-3 rounded-full text-xs transition cursor-pointer"
                >
                  Escolha o plano
                </button>
              </div>
            </div>

            {/* Plan 2: IA Pro (Featured Highlighting) */}
            <div className="bg-slate-900 border-2 border-[#00a884] rounded-2xl p-6 text-white flex flex-col justify-between relative shadow-xl shadow-[#00a884]/5">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#00a884] text-white font-extrabold font-mono text-[9px] uppercase px-3 py-1 rounded-full whitespace-nowrap">IDEAL EM LUANDA</span>
              
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <h4 className="font-display font-extrabold text-white text-lg">IA Pro</h4>
                  <p className="text-slate-400 text-xs font-sans">Ideal para escala profissional com mais recursos.</p>
                </div>

                <div className="py-2 border-y border-slate-800">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-black text-2.5xl text-white">R$ {proPrice.real}</span>
                    <span className="text-slate-400 text-xs">/mês</span>
                  </div>
                  <span className="text-[11px] text-[#00a884] font-mono font-bold block mt-1">
                    ~ {proPrice.kwanza.toLocaleString()} KZ /mês
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-300 pt-2 font-sans">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span className="font-bold text-white">Até {whatsappNumbers} Números simultâneos</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Acesso ao painel completo</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Atendentes ilimitados no suporte</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Chatbots ilimitados de inteligência</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>CRM Kanban de vendas arrastáveis</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span className="text-emerald-300">Acompanhamento e suporte VIP</span></div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                  className="w-full text-center bg-[#00a884] hover:bg-[#008f6f] text-white font-bold py-2.5 px-3 rounded-full text-xs transition cursor-pointer shadow shadow-[#00a884]/20"
                >
                  Escolha o plano
                </button>
              </div>
            </div>

            {/* Plan 3: Custom Option */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-[#00a884]/30 hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="font-display font-extrabold text-slate-800 text-lg uppercase tracking-tight">Personalizado</h4>
                  <p className="text-slate-400 text-xs font-sans">Para grandes volumes comerciais, integrações.</p>
                </div>

                <div className="py-4 border-y border-slate-100">
                  <h5 className="font-display font-extrabold text-slate-800 text-sm">Fale com Consultores</h5>
                  <span className="text-xs text-slate-400 font-sans block mt-1">Integração sob medida prioritária</span>
                </div>

                <div className="space-y-2 text-xs text-slate-500 pt-2 font-sans">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Números customizados</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Infraestrutura robusta dedicada</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Faturamento via Contrato</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>Gerente de Contas dedicado</span></div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00a884] shrink-0" /> <span>SLA de disponibilidade 99.9%</span></div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => { setIsLogin(false); setError(''); setShowAuthModal(true); }}
                  className="w-full text-center bg-[#0f172a] hover:bg-[#0f172a]/90 text-white font-bold py-2.5 px-3 rounded-full text-xs transition cursor-pointer"
                >
                  Entrar em Contato
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 12. FAQ ACCORDIONS (PRECISE RECREATION OF ACCORDION PATTERNS) */}
      <section id="faq" className="py-20 px-6 bg-slate-50 border-b border-slate-100">
        <div className="max-w-4xl mx-auto space-y-12">
          
          <div className="text-center max-w-xl mx-auto space-y-3">
            <span className="text-[11px] uppercase font-bold text-[#00a884] font-mono tracking-wider bg-[#00a884]/10 px-2 rounded">DÚVIDAS FREQUENTES</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0f172a]">
              Perguntas Frequentes
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              Consulte as principais dúvidas sobre o funcionamento do Frontzapp em Angola.
            </p>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto text-left font-sans">
            {faqItems.map((item, idx) => {
              const isOpen = activeFaqIndex === idx;
              return (
                <div 
                  key={idx} 
                  className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-xs transition-all duration-300"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                    className="w-full flex justify-between items-center p-4 text-xs font-bold text-slate-800 hover:text-[#00a884] transition-colors cursor-pointer text-left focus:outline-none"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#00a884] shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  <div 
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      isOpen ? 'max-h-[300px] border-t border-slate-100 px-4 py-3' : 'max-h-0'
                    }`}
                  >
                    <p className="text-slate-500 text-[11.5px] leading-relaxed whitespace-pre-wrap">{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 13. MODAL OVERLAY: SIGN-IN AND CREATE BOT */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 relative text-left border border-slate-100">
            
            <button 
              onClick={() => setShowAuthModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-50 p-1.5 rounded-full border border-slate-100 cursor-pointer transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 text-center">
              <h3 className="font-display font-extrabold text-xl text-[#0f172a]">
                {isLogin ? 'Login do Negociante' : 'Crie sua Conta'}
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                {isLogin ? 'Insira seu e-mail corporativo para fazer login na console.' : 'Crie sua conta em 30 segundos de forma segura.'}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-650 text-xs p-3 rounded-xl font-mono">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-slate-700">
              {!isLogin && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Nome da Empresa</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                      placeholder="Ex: Ginga Boutique Lda"
                      className="w-full bg-[#f8fafc] border border-[#e2e8f0] focus:border-[#00a884] rounded-xl px-3.5 py-2.5 text-slate-800 font-sans focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Sector</label>
                      <select
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        className="w-full bg-[#f8fafc] border border-[#e2e8f0] focus:border-[#00a884] rounded-xl p-2.5 text-slate-800 focus:outline-none"
                      >
                        <option>Lojas & Boutiques</option>
                        <option>Alimentação & Restaurante</option>
                        <option>Clínicas & Hospitais</option>
                        <option>Salões de Beleza & Spa</option>
                        <option>Barbearias</option>
                        <option>Imobiliárias</option>
                      </select>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Telemóvel (Angola)</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        placeholder="923456789"
                        className="w-full bg-[#f8fafc] border border-[#e2e8f0] focus:border-[#00a884] rounded-xl px-3.5 py-2.5 text-slate-800 font-sans focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">E-mail de Negócio</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="nome@empresa.com"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] focus:border-[#00a884] rounded-xl px-3.5 py-2.5 text-slate-800 font-sans focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 pb-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Palavra-passe</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] focus:border-[#00a884] rounded-xl px-3.5 py-2.5 text-slate-800 font-sans focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white font-extrabold py-3 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 text-xs shadow-lg shadow-[#00a884]/15"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    {isLogin ? 'Fazer login' : 'Configurar Meu Robô'} <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="flex justify-between items-center text-[10px] font-bold border-t border-slate-100 pt-4 text-slate-400">
              <button 
                onClick={() => setIsLogin(!isLogin)} 
                className="hover:text-[#00a884] underline transition cursor-pointer"
              >
                {isLogin ? 'Não tem conta? Crie uma!' : 'Já é registado? Faça login!'}
              </button>
              
              <button 
                onClick={() => {
                  setEmail('evaristopaulocassoma00@gmail.com');
                  setPassword('123456');
                  setIsLogin(true);
                }}
                className="hover:text-[#00a884] transition cursor-pointer font-mono"
              >
                Preencher Ginga Demo
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 14. FOOTER */}
      <footer className="bg-white border-t border-[#f1f5f9] py-12 px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-2">
            <div className="bg-[#00a884]/15 p-1 rounded-lg">
              <MessageSquare className="w-4 h-4 text-[#00a884]" />
            </div>
            <span className="font-display font-black text-slate-800 text-sm">
              Front<span className="text-[#00a884]">zapp</span>
            </span>
            <span className="text-[10px] text-slate-400">© 2026. Todos os direitos reservados.</span>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center items-center font-semibold text-slate-500">
            <a href="#features" className="hover:text-[#00a884] transition">Funções</a>
            <a href="#pricing" className="hover:text-[#00a884] transition">Preços em Kwanzas</a>
            <div className="flex gap-2 items-center text-[10px] text-slate-400 font-mono">
              <span>CNPJ: 60.340.978/0001-24 - FRONTZAPP LTDA</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
