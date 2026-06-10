/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bot, 
  Plus, 
  Trash, 
  HelpCircle, 
  Save, 
  CheckCircle, 
  Clock, 
  Truck, 
  ShieldAlert, 
  BookOpen, 
  Send, 
  Sparkles, 
  MessageSquare, 
  Volume2, 
  FileText,
  Edit2,
  X,
  ShoppingBag,
  Calendar,
  DollarSign,
  Briefcase,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import { TrainingConfig, FAQ, Product, Service } from '../types';

interface TrainingViewProps {
  training: TrainingConfig;
  onUpdateTraining: (updated: Partial<TrainingConfig>) => void;
  onSaveConfig: () => void;
  // Catalog fields & sync props to satisfy prompt 2
  products: Product[];
  services: Service[];
  onAddProduct: (p: Omit<Product, 'id'>) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddService: (s: Omit<Service, 'id'>) => void;
  onUpdateService: (s: Service) => void;
  onDeleteService: (id: string) => void;
}

export function TrainingView({
  training,
  onUpdateTraining,
  onSaveConfig,
  products,
  services,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddService,
  onUpdateService,
  onDeleteService
}: TrainingViewProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<'rules' | 'advanced' | 'catalog' | 'faq' | 'knowledge' | 'sandbox'>('rules');

  const [companyDescription, setCompanyDescription] = useState(training.companyDescription || '');
  const [businessHours, setBusinessHours] = useState(training.businessHours || '');
  const [deliveryPolicy, setDeliveryPolicy] = useState(training.deliveryPolicy || '');
  const [humanBypassKeywords, setHumanBypassKeywords] = useState(training.humanBypassKeywords || '');
  
  // Custom Tone & guidelines
  const [botTone, setBotTone] = useState<'professional' | 'friendly' | 'concise' | 'persuasive'>(training.botTone || 'professional');
  const [systemDirectives, setSystemDirectives] = useState(training.systemDirectives || '');

  // Advanced Training fields to satisfy prompt 2
  const [ibanDetails, setIbanDetails] = useState(training.ibanDetails || 'Banco BAI: 0040.0000.9981.8210.1018.1\nTitular: Ginga Fashion Lda\nPor favor, envie o comprovativo por aqui.');
  const [qualificationQuestions, setQualificationQuestions] = useState(training.qualificationQuestions || '1. Nome completo\n2. Endereço / Bairro de entrega em Luanda\n3. Telefone móvel alternativo');
  const [customGreeting, setCustomGreeting] = useState(training.customGreeting || 'Olá! Seja muito bem-vindo à Ginga Fashion & Beleza. Sou a Megan, assistente virtual inteligente oficial. Como posso lhe ajudar hoje? 🌸');
  const [competitorGuidelines, setCompetitorGuidelines] = useState(training.competitorGuidelines || 'Lembre ao cliente que nosso diferencial é o frete expresso gratuito em Talatona, costuras reforçadas tradicionais, e material 100% autêntico que outras lojas genéricas não possuem.');

  // Local FAQs management
  const [faqList, setFaqList] = useState<FAQ[]>(training.faqs || []);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [showFaqForm, setShowFaqForm] = useState(false);

  // Local Knowledge base management
  const [knowledgeList, setKnowledgeList] = useState<Array<{ id: string; title: string; content: string }>>(training.knowledgeDocs || []);
  const [docTitle, setDocTitle] = useState('');
  const [docContent, setDocContent] = useState('');
  const [showDocForm, setShowDocForm] = useState(false);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Catalog tab sub-tab inside Training
  const [catalogSubTab, setCatalogSubTab] = useState<'products' | 'services'>('products');
  const [showProductModal, setShowProductModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Product Inputs
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCat, setProdCat] = useState('Moda Feminina');
  const [prodImage, setProdImage] = useState('');
  const [prodStock, setProdStock] = useState('10');

  // Service Inputs
  const [servName, setServName] = useState('');
  const [servPrice, setServPrice] = useState('');
  const [servDuration, setServDuration] = useState('60');
  const [servAvail, setServAvail] = useState('Segunda a Sábado, das 09h00 às 18h00');

  const [catalogError, setCatalogError] = useState('');

  // Test Sandbox Chat
  const [sandboxMessages, setSandboxMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    { 
      sender: 'bot', 
      text: 'Olá! Sou o seu atendente inteligente do WhatsApp em fase de treino. Envie uma mensagem de simulação abaixo para ver como respondo com base nas suas novas regras de treino, base de conhecimento e catálogo!', 
      time: 'Agora' 
    }
  ]);
  const [sandboxInput, setSandboxInput] = useState('');
  const [isSandboxTyping, setIsSandboxTyping] = useState(false);

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdPrice('');
    setProdDesc('');
    setProdCat('Moda Feminina');
    setProdImage('');
    setProdStock('10');
    setCatalogError('');
    setShowProductModal(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdPrice(p.price.toString());
    setProdDesc(p.description);
    setProdCat(p.category);
    setProdImage(p.image);
    setProdStock(p.stock.toString());
    setCatalogError('');
    setShowProductModal(true);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodDesc) {
      setCatalogError('Preencha os campos obrigatórios.');
      return;
    }
    const parsedPrice = parseFloat(prodPrice);
    const parsedStock = parseInt(prodStock);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setCatalogError('Preço deve ser maior que zero.');
      return;
    }

    if (editingProduct) {
      onUpdateProduct({
        id: editingProduct.id,
        name: prodName,
        price: parsedPrice,
        description: prodDesc,
        category: prodCat,
        image: prodImage || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200",
        stock: isNaN(parsedStock) ? 5 : parsedStock
      });
    } else {
      onAddProduct({
        name: prodName,
        price: parsedPrice,
        description: prodDesc,
        category: prodCat,
        image: prodImage || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200",
        stock: isNaN(parsedStock) ? 5 : parsedStock
      });
    }
    setShowProductModal(false);
  };

  const openAddServiceModal = () => {
    setEditingService(null);
    setServName('');
    setServPrice('');
    setServDuration('60');
    setServAvail('Segunda a Sábado, das 09h00 às 18h00');
    setCatalogError('');
    setShowServiceModal(true);
  };

  const openEditServiceModal = (s: Service) => {
    setEditingService(s);
    setServName(s.name);
    setServPrice(s.price.toString());
    setServDuration(s.duration.toString());
    setServAvail(s.availability);
    setCatalogError('');
    setShowServiceModal(true);
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!servName || !servPrice || !servDuration) {
      setCatalogError('Preencha todos os campos obrigatórios.');
      return;
    }
    const parsedPrice = parseFloat(servPrice);
    const parsedDuration = parseInt(servDuration);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setCatalogError('Preço deve ser maior que zero.');
      return;
    }

    if (editingService) {
      onUpdateService({
        id: editingService.id,
        name: servName,
        price: parsedPrice,
        duration: isNaN(parsedDuration) ? 60 : parsedDuration,
        availability: servAvail
      });
    } else {
      onAddService({
        name: servName,
        price: parsedPrice,
        duration: isNaN(parsedDuration) ? 60 : parsedDuration,
        availability: servAvail
      });
    }
    setShowServiceModal(false);
  };

  // FAQ Addition
  const handleAddFAQ = () => {
    if (!newQuestion || !newAnswer) return;
    const item: FAQ = {
      id: `faq-${Date.now()}`,
      question: newQuestion,
      answer: newAnswer
    };
    const updated = [...faqList, item];
    setFaqList(updated);
    onUpdateTraining({ faqs: updated });
    onSaveConfig();
    
    setNewQuestion('');
    setNewAnswer('');
    setShowFaqForm(false);
  };

  const handleDeleteFaq = (id: string) => {
    const updated = faqList.filter((f) => f.id !== id);
    setFaqList(updated);
    onUpdateTraining({ faqs: updated });
    onSaveConfig();
  };

  // Knowledge docs addition
  const handleAddKnowledge = () => {
    if (!docTitle || !docContent) return;
    const item = {
      id: `doc-${Date.now()}`,
      title: docTitle,
      content: docContent
    };
    const updated = [...knowledgeList, item];
    setKnowledgeList(updated);
    onUpdateTraining({ knowledgeDocs: updated });
    onSaveConfig();
    
    setDocTitle('');
    setDocContent('');
    setShowDocForm(false);
  };

  const handleDeleteKnowledge = (id: string) => {
    const updated = knowledgeList.filter((k) => k.id !== id);
    setKnowledgeList(updated);
    onUpdateTraining({ knowledgeDocs: updated });
    onSaveConfig();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTraining({
      companyDescription,
      businessHours,
      deliveryPolicy,
      humanBypassKeywords,
      botTone,
      systemDirectives,
      ibanDetails,
      qualificationQuestions,
      customGreeting,
      competitorGuidelines
    });
    
    onSaveConfig();
    
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  // Bot response generation simulate logic inside training sandbox
  const handleSendSandboxMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxInput.trim()) return;

    const userText = sandboxInput.trim();
    const time = new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    
    const newMsgs = [...sandboxMessages, { sender: 'user' as const, text: userText, time }];
    setSandboxMessages(newMsgs);
    setSandboxInput('');
    setIsSandboxTyping(true);

    setTimeout(() => {
      let reply = "";
      const lower = userText.toLowerCase();

      // Check human bypass
      const bypassWords = humanBypassKeywords.split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
      const isBypass = bypassWords.some(word => lower.includes(word));

      if (isBypass) {
        reply = "⚠️ [Gatilho de Desvio Humano] Percebi que deseja falar com um atendente humano. Estou transferindo para a nossa colega especializada na boutique neste instante!";
      } else {
        // Check local FAQs
        const matchedFaq = faqList.find(f => 
          lower.includes(f.question.toLowerCase()) || 
          f.question.toLowerCase().split(' ').some(word => word.length > 4 && lower.includes(word))
        );

        // Check local Knowledge base
        const matchedDoc = knowledgeList.find(d => 
          lower.includes(d.title.toLowerCase()) || 
          d.title.toLowerCase().split(' ').some(word => word.length > 4 && lower.includes(word))
        );

        // Check Catalog Products match
        const matchedProduct = products.find(p => lower.includes(p.name.toLowerCase()));
        const matchedService = services.find(s => lower.includes(s.name.toLowerCase()));

        if (matchedFaq) {
          reply = matchedFaq.answer;
        } else if (matchedProduct) {
          reply = `*${matchedProduct.name}* está disponível no nosso catálogo de vendas por *${matchedProduct.price.toLocaleString('pt-PT')} KZ*. Descrição: ${matchedProduct.description}. Stock comercial: ${matchedProduct.stock} unidades.`;
        } else if (matchedService) {
          reply = `Oferecemos o serviço *${matchedService.name}* com taxa de reserva de *${matchedService.price.toLocaleString('pt-PT')} KZ*. Duração do atendimento: *${matchedService.duration} minutos*. Disponível: ${matchedService.availability}.`;
        } else if (matchedDoc) {
          reply = `De acordo com os nossos manuais de "${matchedDoc.title}": ${matchedDoc.content}`;
        } else if (lower.includes('horar') || lower.includes('hora') || lower.includes('aberto')) {
          reply = businessHours ? `O nosso horário de atendimento oficial é: ${businessHours}` : "Atendemos de Segunda a Sábado das 08h00 às 19h00.";
        } else if (lower.includes('entreg') || lower.includes('taxa') || lower.includes('motoboy') || lower.includes('frete')) {
          reply = deliveryPolicy ? `Focamos em entregas ágeis: ${deliveryPolicy}` : "Entregamos em toda Luanda por motoboy ágil.";
        } else if (lower.includes('iban') || lower.includes('banco') || lower.includes('pagar') || lower.includes('transferència')) {
          reply = ibanDetails ? `Para formalizar o seu pagamento, utilize estas coordenadas:\n${ibanDetails}` : "Aceitamos transferências instantâneas BAI/BFA, Unitel Money e Afrimoney.";
        } else {
          // generic fallback based on Tone
          if (botTone === 'professional') {
            reply = `A Ginga agradece o seu contacto. Informamos que a sua solicitação está a ser analisada. Como posso ajudá-lo(a) melhor com base nos nossos serviços estruturados?`;
          } else if (botTone === 'friendly') {
            reply = `Olá! Tudo bem contigo? Que bom falar contigo hoje! 😊 Me conta, qual peça do nosso catálogo ou serviço no salão conquistou o teu coração?`;
          } else if (botTone === 'concise') {
            reply = `Olá. Indique por favor qual é o produto ou serviço do seu interesse para lhe responder rápido.`;
          } else {
            reply = `Sabia que temos peças exclusivas hoje com stock quase a acabar? 🚀 Vamos fechar a sua encomenda já? Diga-me qual é o seu endereço!`;
          }
        }
      }

      setSandboxMessages(prev => [
        ...prev, 
        { 
          sender: 'bot' as const, 
          text: reply, 
          time: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
      setIsSandboxTyping(false);
    }, 1000);
  };

  return (
    <div className="space-y-6" id="training-view">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <h3 className="font-display font-black text-slate-900 text-lg leading-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" /> Treino Inteligente da IA
          </h3>
          <p className="text-slate-400 text-xs">Configure o tom comercial, refine o catálogo, gerencie FAQs e simule o robô do WhatsApp.</p>
        </div>
        
        {savedSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs py-1.5 px-3 rounded-xl flex items-center gap-1.5 font-mono animate-bounce">
            <CheckCircle className="w-3.5 h-3.5" /> Configurações de Treino Guardadas!
          </div>
        )}
      </div>

      {/* Internal training sub navigation */}
      <div className="flex flex-wrap gap-2 sm:gap-4 border-b border-slate-200 pb-px">
        <button
          type="button"
          onClick={() => setActiveSubTab('rules')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'rules' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5" /> 1. Descrição & Tom
          </span>
          {activeSubTab === 'rules' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('advanced')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'advanced' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> 2. Coleta de Leads & Pagamento
          </span>
          {activeSubTab === 'advanced' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('catalog')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'catalog' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" /> 3. Catálogo de Vendas (Treino)
          </span>
          {activeSubTab === 'catalog' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('faq')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'faq' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" /> 4. FAQs Automatizados
          </span>
          {activeSubTab === 'faq' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('knowledge')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'knowledge' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> 5. Documentos Extras ({knowledgeList.length})
          </span>
          {activeSubTab === 'knowledge' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('sandbox')}
          className={`pb-3 text-xs font-display font-bold relative transition ${
            activeSubTab === 'sandbox' ? 'text-emerald-500 font-bold' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-500 animate-pulse" /> 6. Simulador Live
          </span>
          {activeSubTab === 'sandbox' && <span className="absolute bottom-0 left-0 w-full h-[3px] bg-emerald-500 rounded-full" />}
        </button>
      </div>

      {/* SUB-TAB 1: BASIC RULES */}
      {activeSubTab === 'rules' && (
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-2xs">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800">História & Identidade de Marca (Contexto IA vital)</label>
                <textarea
                  rows={4}
                  value={companyDescription}
                  onChange={(e) => setCompanyDescription(e.target.value)}
                  placeholder="Ex Ginga Fashion & Beleza é uma boutique especializada em Talatona, Luanda..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-800 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Horários de Atendimento Comercial
                  </label>
                  <input
                    type="text"
                    value={businessHours}
                    onChange={(e) => setBusinessHours(e.target.value)}
                    placeholder="Segunda-Sábado: 08h às 19h"
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-800 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-slate-400" /> Política de Entregas & Moedas
                  </label>
                  <input
                    type="text"
                    value={deliveryPolicy}
                    onChange={(e) => setDeliveryPolicy(e.target.value)}
                    placeholder="Benfica Grátis, Kilamba 1.500 KZ"
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* TONES CHOPPER */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> Tom de Resposta Oficial da IA
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  {[
                    { id: 'professional', label: 'Profissional', desc: 'Sério, educado e corporativo' },
                    { id: 'friendly', label: 'Amigável', desc: 'Caloroso e cheio de carinho' },
                    { id: 'concise', label: 'Direto', desc: 'Respostas curtas e rápidas' },
                    { id: 'persuasive', label: 'Comercial', desc: 'Focado em conversão e vendas' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setBotTone(t.id as any)}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition select-none ${
                        botTone === t.id 
                          ? 'bg-white border-emerald-500 shadow-xs ring-2 ring-emerald-500/10' 
                          : 'bg-transparent border-transparent hover:bg-white/60'
                      }`}
                    >
                      <span className="block text-xs font-bold text-slate-800">{t.label}</span>
                      <span className="block text-[9px] text-slate-400 leading-tight mt-0.5">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800">Diretivas Extraordinárias de Negociação</label>
                <textarea
                  rows={2}
                  value={systemDirectives}
                  onChange={(e) => setSystemDirectives(e.target.value)}
                  placeholder="Ex: Nunca dê mais que 10% de desconto. Ofereça frete gratuito para compras acima de 50.000 KZ."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-sans"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Gatilhos de Transição para o Atendente Humano
                </label>
                <input
                  type="text"
                  value={humanBypassKeywords}
                  onChange={(e) => setHumanBypassKeywords(e.target.value)}
                  placeholder="falar com atendente, gerente, suporte, reclamar, ajuda"
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 transition text-xs font-display shadow"
                >
                  <Save className="w-4 h-4" /> Gravar Definições Ativas
                </button>
              </div>

            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 space-y-4 border border-slate-800">
              <h5 className="font-display font-black text-xs text-emerald-400 uppercase tracking-wider">Como funciona o Tom de Voz?</h5>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                O robô simula um vendedor real de Luanda. Mudar o tom ajusta o cabeçalho de comportamento que o robô do WhatsApp usará para responder a cada cliente no simulador e na vida real!
              </p>
            </div>
          </div>
        </form>
      )}

      {/* SUB-TAB 2: ADVANCED LEADS & EXPERT TRAINING OPTIONS */}
      {activeSubTab === 'advanced' && (
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-2xs">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-500" /> Mensagem de Boas-vindas Inicial da IA
                </label>
                <textarea
                  rows={2}
                  value={customGreeting}
                  onChange={(e) => setCustomGreeting(e.target.value)}
                  placeholder="Como o robô saúda o cliente pela primeira vez..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-sans"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-blue-500" /> Detalhes Financeiros & IBAN de Treino (Instruções de pagamento)
                </label>
                <textarea
                  rows={3}
                  value={ibanDetails}
                  onChange={(e) => setIbanDetails(e.target.value)}
                  placeholder="Banco BAI, IBAN, Titular..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-mono"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-amber-500" /> Perguntas de Qualificação Especial de Leads (Para o comercial fechar depois)
                </label>
                <textarea
                  rows={3}
                  value={qualificationQuestions}
                  onChange={(e) => setQualificationQuestions(e.target.value)}
                  placeholder="Dados obrigatórios para coletar do cliente..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-sans"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-red-500" /> Diretivas Anti-Concorrência e Valorização Comercial
                </label>
                <textarea
                  rows={2}
                  value={competitorGuidelines}
                  onChange={(e) => setCompetitorGuidelines(e.target.value)}
                  placeholder="Como responder se falarem que em outras lojas é mais barato..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition leading-relaxed font-sans"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 transition text-xs font-display shadow"
                >
                  <Save className="w-4 h-4" /> Gravar Parâmetros Estratégicos
                </button>
              </div>

            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-emerald-950 text-emerald-100 rounded-2xl p-5 border border-emerald-900 space-y-3 text-xs leading-relaxed">
              <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Qualificação Ativa</span>
              <p>Ao treinar a IA com perguntas de qualificação e IBAN, você reduz o tempo do seu comercial e garante que o cliente receba os dados bancários corretos de forma autónoma.</p>
            </div>
          </div>
        </form>
      )}

      {/* SUB-TAB 3: INTEGRATED CATALOG FOR QUICK EDITS (Solving Prompt 2) */}
      {activeSubTab === 'catalog' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex gap-4 text-xs font-bold uppercase font-mono tracking-wide">
                <button 
                  onClick={() => setCatalogSubTab('products')}
                  className={`pb-2 transition relative ${catalogSubTab === 'products' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  🛍️ Produtos de Loja ({products.length})
                  {catalogSubTab === 'products' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-emerald-500" />}
                </button>
                <button 
                  onClick={() => setCatalogSubTab('services')}
                  className={`pb-2 transition relative ${catalogSubTab === 'services' ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  📅 Serviços da Agenda ({services.length})
                  {catalogSubTab === 'services' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-emerald-500" />}
                </button>
              </div>
              
              <div>
                {catalogSubTab === 'products' ? (
                  <button 
                    onClick={openAddProductModal}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Produto
                  </button>
                ) : (
                  <button 
                    onClick={openAddServiceModal}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Registar Serviço
                  </button>
                )}
              </div>
            </div>

            {/* PRODUCT STREAM */}
            {catalogSubTab === 'products' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex justify-between items-start gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h6 className="font-bold text-slate-950 text-xs truncate leading-tight">{p.name}</h6>
                        <span className="block text-[10px] text-slate-400 truncate uppercase tracking-even mb-1">{p.category}</span>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{p.description}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-bold text-slate-900 text-xs font-display">{p.price.toLocaleString('pt-PT')} KZ</span>
                          <span className="text-[9px] bg-slate-200/60 font-mono text-slate-500 px-1.5 py-0.5 rounded">Stock: {p.stock}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-1.5 shrink-0">
                      <button 
                        onClick={() => openEditProductModal(p)}
                        className="text-slate-500 hover:bg-slate-200 p-1.5 rounded-lg transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => onDeleteProduct(p.id)}
                        className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 font-mono text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="p-3">Serviço Oferecido</th>
                      <th className="p-3">Duração</th>
                      <th className="p-3">Disponibilidade</th>
                      <th className="p-3 text-right">Preço</th>
                      <th className="p-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.id} className="border-b border-slate-50 text-slate-700 hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-900">{s.name}</td>
                        <td className="p-3">{s.duration} min</td>
                        <td className="p-3 text-slate-400">{s.availability}</td>
                        <td className="p-3 text-right font-display font-bold text-slate-900">{s.price.toLocaleString('pt-PT')} KZ</td>
                        <td className="p-3 text-center">
                          <div className="inline-flex gap-1 justify-center">
                            <button onClick={() => openEditServiceModal(s)} className="text-slate-500 hover:bg-slate-100 p-1 rounded"><Edit2 className="w-3" /></button>
                            <button onClick={() => onDeleteService(s.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash className="w-3" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>
      )}

      {/* SUB-TAB 4: FAQS */}
      {activeSubTab === 'faq' && (
        <div className="max-w-4xl space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <span className="text-xs text-slate-800 font-bold uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" /> Banco de Perguntas e Respostas Frequentes (FAQs)
              </span>
              
              <button 
                type="button"
                onClick={() => setShowFaqForm(!showFaqForm)}
                className="text-xs text-emerald-500 hover:underline flex items-center gap-1 cursor-pointer font-bold"
              >
                {showFaqForm ? "Cancelar" : "+ Nova FAQ Relâmpago"}
              </button>
            </div>

            {/* Inline add form */}
            {showFaqForm && (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3 text-xs text-slate-700">
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Pergunta Comum do Cliente</span>
                  <input
                    type="text"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Ex: Aceitam pagamentos por parcelas?"
                    className="w-full border border-slate-200 rounded-lg bg-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Resposta Recomendada do Robô</span>
                  <textarea
                    rows={2}
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Ex: Não, aceitamos apenas pagamentos à vista via Multicaixa ou transferência de momento."
                    className="w-full border border-slate-200 rounded-lg bg-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddFAQ}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer inline-block"
                >
                  Registar FAQ no Cérebro do Bot
                </button>
              </div>
            )}

            {/* List */}
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {faqList.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Ainda não adicionou nenhuma pergunta frequente personalizada. Crie uma para treinar a IA!
                </div>
              ) : (
                faqList.map((f) => (
                  <div key={f.id} className="p-4 bg-slate-50/50 hover:bg-slate-50/90 border border-slate-100 rounded-xl flex items-start justify-between gap-3 text-xs transition">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <p className="font-bold text-slate-900 leading-snug">Q: {f.question}</p>
                      <p className="text-slate-600 leading-relaxed font-sans">A: {f.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFaq(f.id)}
                      className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer transition shrink-0"
                      title="Excluir FAQ"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: KNOWLEDGE FILE CARDS */}
      {activeSubTab === 'knowledge' && (
        <div className="max-w-4xl space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <span className="text-xs text-slate-800 font-bold uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-500" /> Base de Documentos & Manuais
              </span>
              
              <button 
                type="button"
                onClick={() => setShowDocForm(!showDocForm)}
                className="text-xs text-emerald-500 hover:underline flex items-center gap-1 cursor-pointer font-bold"
              >
                {showDocForm ? "Cancelar" : "+ Novo Documento"}
              </button>
            </div>

            {showDocForm && (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3 text-xs text-slate-700">
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-mono text-slate-400 font-bold">Título do Documento</span>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="Ex: Manual de Garantias, Política de Estorno de Luanda"
                    className="w-full border border-slate-200 rounded-lg bg-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-mono text-slate-400 font-bold font-sans">Conteúdo de Apoio (Texto Único)</span>
                  <textarea
                    rows={4}
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="Os nossos artigos têm garantia de fabrico de 30 dias..."
                    className="w-full border border-slate-200 rounded-lg bg-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddKnowledge}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer inline-block"
                >
                  Registar Documento de Treino
                </button>
              </div>
            )}

            {/* Knowledge List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {knowledgeList.length === 0 ? (
                <div className="col-span-2 text-center py-16 text-slate-400 text-xs text-slate-500">
                  Nenhum documento registado. Adicione fichas de políticas, termos para instruir o cérebro da IA.
                </div>
              ) : (
                knowledgeList.map((d) => (
                  <div key={d.id} className="p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-200/60 rounded-xl flex items-start justify-between gap-3 text-xs transition">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <h6 className="font-bold text-slate-900 truncate">{d.title}</h6>
                      </div>
                      <p className="text-slate-500 leading-relaxed font-sans text-[11px] line-clamp-3">
                        {d.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteKnowledge(d.id)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded-md cursor-pointer transition shrink-0"
                      title="Excluir Documento"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

      {/* SUB-TAB 6: LIVE CONVERSATION SANDBOX */}
      {activeSubTab === 'sandbox' && (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[480px]">
            <div className="bg-white border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white"></span>
                  <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 font-bold uppercase font-mono text-sm shadow-2xs">
                    IA
                  </div>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Treinador do WhatsApp</h5>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] text-slate-400 font-mono font-medium">Modo de Teste Dinâmico</span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className="text-[9px] text-emerald-500 font-semibold capitalize font-mono">Tom {botTone}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSandboxMessages([
                  { sender: 'bot', text: 'Chat reiniciado! Escreva abaixo para ver os resultados do treino da IA.', time: 'Agora' }
                ])}
                className="text-[10px] text-slate-400 hover:text-slate-600 font-mono uppercase bg-slate-100 rounded-md px-2 py-1 transition cursor-pointer"
              >
                Limpar
              </button>
            </div>

            <div className="p-4 flex-grow overflow-y-auto space-y-3.5 flex flex-col scrollbar-thin">
              {sandboxMessages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs relative ${
                    msg.sender === 'user' 
                      ? 'bg-emerald-500 text-slate-950 self-end rounded-tr-none' 
                      : 'bg-white border border-slate-200/80 text-slate-700 self-start rounded-tl-none shadow-3xs'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed font-sans">{msg.text}</p>
                  <span className="block text-[8px] text-slate-400 mt-1 text-right font-mono font-medium">{msg.time}</span>
                </div>
              ))}

              {isSandboxTyping && (
                <div className="bg-white border border-slate-100 shadow-3xs text-slate-400 text-[10px] self-start rounded-xl rounded-tl-none px-3.5 py-2 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  escrevendo...
                </div>
              )}
            </div>

            <form onSubmit={handleSendSandboxMessage} className="bg-white border-t border-slate-150 p-3 flex gap-2">
              <input
                type="text"
                value={sandboxInput}
                onChange={(e) => setSandboxInput(e.target.value)}
                placeholder="Ex: quanto custa o Vestido Samakaka?"
                className="bg-slate-50 flex-grow border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 focus:bg-white font-sans transition"
              />
              <button
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 p-2.5 py-2 rounded-xl transition cursor-pointer flex items-center justify-center shrink-0 shadow shadow-emerald-500/10"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
          
          <p className="text-[10px] text-slate-400 leading-normal text-center">
            As respostas no simulador usam heuristicas locais para validação instantânea do tom e regras configuradas.
          </p>
        </div>
      )}

      {/* MODAL PRODUCTS EDITOR IN TRAINING (Satisfying Prompt 2) */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-display font-bold text-slate-950 text-xs">
                {editingProduct ? 'Editar Informações do Produto' : 'Gravar Novo Artigo no Treino IA'}
              </h4>
              <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>

            {catalogError && <div className="bg-red-50 text-red-700 text-[10px] p-2 rounded">{catalogError}</div>}

            <form onSubmit={handleCreateProduct} className="space-y-3.5 text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase">Nome Comercial</label>
                <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase">Preço em KZ</label>
                  <input type="number" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase">Estoque</label>
                  <input type="number" value={prodStock} onChange={(e) => setProdStock(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase">Categoria</label>
                <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="w-full border border-slate-200 rounded p-1.5">
                  <option>Moda Feminina</option>
                  <option>Moda Masculina</option>
                  <option>Estética & Beleza</option>
                  <option>Outros</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase">Descrição Curta</label>
                <textarea rows={2} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5 leading-normal" />
              </div>

              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl transition font-sans">
                Gravar Altura no Catálogo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SERVICES EDITOR IN TRAINING (Satisfying Prompt 2) */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-display font-bold text-slate-950 text-xs">
                {editingService ? 'Editar Serviço de Agenda' : 'Registar Serviço de Agenda'}
              </h4>
              <button onClick={() => setShowServiceModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>

            {catalogError && <div className="bg-red-50 text-red-700 text-[10px] p-2 rounded">{catalogError}</div>}

            <form onSubmit={handleCreateService} className="space-y-3.5 text-xs text-slate-700">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase">Nome do Serviço</label>
                <input type="text" value={servName} onChange={(e) => setServName(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-sans">Preço (KZ)</label>
                  <input type="number" value={servPrice} onChange={(e) => setServPrice(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase font-sans">Duração (Min)</label>
                  <input type="number" value={servDuration} onChange={(e) => setServDuration(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase">Dias / Horários Disponíveis</label>
                <input type="text" value={servAvail} onChange={(e) => setServAvail(e.target.value)} required className="w-full border border-slate-200 rounded px-2.5 py-1.5" />
              </div>

              <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-xl transition font-sans">
                Gravar Serviço de Agenda
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
