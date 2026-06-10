/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

// Parse JSON bodies
app.use(express.json());

// Initialize Gemini client if API key is present
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini client successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini client:", err);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not defined. AI features will fallback to automated heuristic answers.");
}

// Initial/default AppState
const defaultState = {
  company: {
    name: "Ginga Fashion & Beleza",
    category: "Lojas & Salões de Beleza",
    phone: "+244 923 456 789",
    address: "Avenida Lucrecia Paim, Edifício Talatona 14, Talatona, Luanda (Próximo ao Belas Shopping)",
    logo: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=150",
    sector: "Comércio de Roupas & Estética de Cabelos/Unhas",
    whatsappNumber: "+244 931 999 888"
  },
  products: [
    {
      id: "prod-1",
      name: "Vestido Tradicional Samakaka",
      price: 18500,
      description: "Vestido curto em tecido Samakaka 100% algodão, ideal para ocasiões de gala ou estilo executivo requintado.",
      category: "Moda Feminina",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200",
      stock: 12
    },
    {
      id: "prod-2",
      name: "Esmalte em Gel Ginga Premium",
      price: 4500,
      description: "Esmalte gel de alta duração com secagem ultra-rápida. Cores vibrantes inspiradas no pôr do sol de Luanda.",
      category: "Estética & Beleza",
      image: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=200",
      stock: 35
    },
    {
      id: "prod-3",
      name: "Camisa Masculina Tradicional Kilamba",
      price: 15000,
      description: "Camisa de mangas curtas com aplicações de estampa africana na gola e no bolso frontal. Tecido fresco.",
      category: "Moda Masculina",
      image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200",
      stock: 8
    }
  ],
  services: [
    {
      id: "serv-1",
      name: "Trançado Nagô Completo",
      price: 12500,
      duration: 120,
      availability: "Segunda a Sábado, das 09h00 às 17h00"
    },
    {
      id: "serv-2",
      name: "Corte Masculino Degradê Premium",
      price: 3500,
      duration: 40,
      availability: "Segunda a Domingo, das 08h00 às 19h00"
    },
    {
      id: "serv-3",
      name: "Manicure & Nail Art Luanda Star",
      price: 7500,
      duration: 60,
      availability: "Terça a Sábado, das 09h00 às 18h00"
    }
  ],
  training: {
    companyDescription: "A Ginga Fashion & Beleza é a melhor boutique unificada de vestuário de Luanda e um prestigiado estúdio de estética capilar e design de unhas. Localizados em Talatona, oferecemos moda com toques de ancestralidade, produtos sofisticados e atendimento acolhedor voltado para elevar a autoestima dos nossos clientes.",
    businessHours: "Segunda a Sábado das 08h00 às 19h00, e Domingos com agendamentos específicos das 08h00 às 13h00.",
    deliveryPolicy: "Entregas em toda Luanda por motoboy autorizado. Benfica e Talatona: Grátis. Kilamba e Nova Vida: 1.500 KZ. Cidade Alta, Mutamba e Maianga: 2.000 KZ. Viana, Cacuaco e Sambizanga: 2.800 KZ. Enviamos via transportadora Macon para outras províncias de Angola (Huambo, Benguela, Lubango, Cabinda, etc.) mediante acerto de frete e pagamento antecipado.",
    faqs: [
      {
        id: "faq-1",
        question: "Quais os métodos de pagamento aceites?",
        answer: "Aceitamos pagamentos instantâneos por TPA (Multicaixa), transferências expressas do BAI/BFA, Unitel Money e Afrimoney. Não oferecemos fiado."
      },
      {
        id: "faq-2",
        question: "Como posso agendar um serviço?",
        answer: "Pode dizer-nos o serviço pretendido, o dia e o horário conveniente. Um dos nossos profissionais logo confirma a reserva. Pode também solicitar ao assistente que insira as suas informações para pré-agendamento automático."
      },
      {
        id: "faq-3",
        question: "Como funcionam as trocas e devoluções?",
        answer: "As trocas podem ser feitas até 7 dias úteis após a compra. As roupas devem estar com a etiqueta original intacta, sem evidências de uso, e apresentar o talão de compra."
      }
    ],
    humanBypassKeywords: "falar com humano, gerente, atendente, ajuda, reclamação, problema, falar com pessoa, emergência, estorno, falar com ruth, falar com avelino"
  },
  connection: {
    status: "connected",
    phoneNumber: "931999888",
    deviceName: "WhatsApp Business API - Servidor Principal Luanda_01",
    qrCodeUrl: "",
    connectedAt: "2026-06-10T12:00:00.000Z",
    isAiResponderActive: true
  },
  clients: [
    {
      id: "cli-1",
      name: "Avelino Cassoma",
      phone: "+244 923 111 222",
      tags: ["Interessado em Roupas", "Cliente Fiel"],
      notes: "Procura vestidos Samakaka para festa de casamento em viana no final de semana.",
      messages: [
        { id: "msg-1-1", sender: "client", content: "Olá, boa tarde! Gostaria de saber se têm o Vestido Samakaka disponível para hoje?", timestamp: "2026-06-10T10:15:00Z", status: "read" },
        { id: "msg-1-2", sender: "ai", content: "Olá Avelino, boa tarde! Sim! Temos o *Vestido Tradicional Samakaka* em estoque por *18.500 KZ*. Quer agendar para passar na boutique ou prefere entrega em Luanda?", timestamp: "2026-06-10T10:16:05Z", status: "read" },
        { id: "msg-1-3", sender: "client", content: "Qual é a taxa de entrega para o Kilamba?", timestamp: "2026-06-10T10:18:22Z", status: "read" },
        { id: "msg-1-4", sender: "ai", content: "Para o *Kilamba*, a taxa de entrega via motoboy é de *1.500 KZ*. Se desejar, posso solicitar a morada e agendar o envio para si!", timestamp: "2026-06-10T10:19:10Z", status: "read" }
      ],
      stage: "customer",
      lastContactAt: "2026-06-10T10:19:10Z"
    },
    {
      id: "cli-2",
      name: "Ruth Faustino",
      phone: "+244 947 333 444",
      tags: ["Serviços", "Novo Lead"],
      notes: "Perguntou sobre manicure no salão de Talatona.",
      messages: [
        { id: "msg-2-1", sender: "client", content: "Olá, qual é o preço da Nail Art completa?", timestamp: "2026-06-10T11:00:00Z", status: "read" },
        { id: "msg-2-2", sender: "ai", content: "Olá Ruth! O nosso serviço *Manicure & Nail Art Luanda Star* custa *7.500 KZ* e leva cerca de 60 minutos. Gostaria de agendar para hoje ou amanhã?", timestamp: "2026-06-10T11:01:14Z", status: "read" }
      ],
      stage: "negotiation",
      lastContactAt: "2026-06-10T11:01:14Z"
    },
    {
      id: "cli-3",
      name: "Djamila António",
      phone: "+244 912 555 666",
      tags: ["Dúvida Geral"],
      notes: "Contatou para saber horários no feriado.",
      messages: [
        { id: "msg-3-1", sender: "client", content: "Vocês estão abertos no feriado da independência nacional?", timestamp: "2026-06-10T12:05:00Z", status: "read" }
      ],
      stage: "lead",
      lastContactAt: "2026-06-10T12:05:00Z"
    }
  ],
  invoices: [
    {
      id: "inv-001",
      companyName: "Ginga Fashion & Beleza",
      planName: "Profissional",
      amount: 45000,
      paymentMethod: "unitel_money",
      status: "approved",
      date: "2026-05-10T08:30:00Z",
      referenceCode: "UTM-923121098"
    },
    {
      id: "inv-002",
      companyName: "Ginga Fashion & Beleza",
      planName: "Profissional",
      amount: 45000,
      paymentMethod: "transfer",
      status: "pending",
      date: "2026-06-10T09:12:00Z",
      proofName: "comprovativo_IBAN_Ginga_06-2026.pdf",
      referenceCode: "TRANS-77884499"
    }
  ],
  logs: [
    {
      id: "log-1",
      actor: "Sistema IA",
      action: "Conectado com sucesso à API Oficial WhatsApp Business",
      timestamp: "2026-06-10T12:00:00Z",
      status: "success"
    },
    {
      id: "log-2",
      actor: "Avelino Cassoma",
      action: "Histórico de mensagens sincronizado",
      timestamp: "2026-06-10T10:15:30Z",
      status: "info"
    },
    {
      id: "log-3",
      actor: "Administração",
      action: "Carregado arquivo de treinamento do agente inteligente",
      timestamp: "2026-06-10T12:10:00Z",
      status: "info"
    }
  ],
  session: {
    email: "evaristopaulocassoma00@gmail.com",
    role: "company", // 'admin' views approve invoices, logs, global management. 'company' manages their dashboard.
    companyId: "ginga-company-001",
    plan: "professional",
    isActive: true
  },
  workflow: [
    {
      id: 'node-start',
      type: 'Inicio',
      title: 'Início do fluxo',
      content: 'Gatilho: Cliente envia qualquer palavra-chave pelo WhatsApp.',
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      x: 60,
      y: 160
    },
    {
      id: 'node-content-1',
      type: 'Conteúdo',
      title: 'Menu de Opções Ginga',
      content: 'Olá! Sou o menu inteligente manual da Ginga Fashion. Digite [1] p/ Catálogo de Roupas, [2] p/ Estúdio de Unhas ou [3] p/ Atendimento Humano.',
      iconColor: 'text-indigo-650',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200',
      x: 300,
      y: 100
    },
    {
      id: 'node-tag-1',
      type: 'Etiqueta',
      title: 'Vincular Tag VIP',
      content: 'Moda Samakaka',
      iconColor: 'text-pink-500',
      bgColor: 'bg-pink-50',
      borderColor: 'border-pink-200',
      x: 540,
      y: 60
    },
    {
      id: 'node-ctrl-1',
      type: 'Controlador de Chat',
      title: 'Direcionador de Atendimento',
      content: 'Ruth',
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      x: 540,
      y: 200
    }
  ]
};

// Ensure database file exists and is populated
const loadDatabase = () => {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      console.log("No existing database file found. Populating default model...");
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultState, null, 2), "utf-8");
      return defaultState;
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    // Merge any missing fields back safely
    const parsed = JSON.parse(data);
    if (!parsed.workflow) {
      parsed.workflow = defaultState.workflow;
    }
    if (parsed.connection && !parsed.connection.responderMode) {
      parsed.connection.responderMode = "ai";
    }
    return parsed;
  } catch (err) {
    console.error("Failed to load database. Returning in-memory defaultState:", err);
    return defaultState;
  }
};

const saveDatabase = (state: any) => {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist database state to disk:", err);
  }
};

// Initial database load
let appDb = loadDatabase();

// Keep stats in memory/sync
const stats = {
  totalMessagesSent: 1540,
  totalClientsServed: 82,
  aiAccuracy: 96,
  activeCompanies: 114
};

// API Endpoints
app.get("/api/db/get", (req, res) => {
  appDb = loadDatabase();
  res.json({ appDb, stats });
});

app.post("/api/db/save", (req, res) => {
  const { newState } = req.body;
  if (!newState) {
    return res.status(400).json({ error: "Missing state structure to store." });
  }
  appDb = newState;
  saveDatabase(appDb);
  res.json({ success: true, appDb });
});

// Admin approves invoice
app.post("/api/admin/approve-invoice", (req, res) => {
  const { invoiceId, approve } = req.body;
  appDb = loadDatabase();
  
  const index = appDb.invoices.findIndex((inv: any) => inv.id === invoiceId);
  if (index !== -1) {
    const prevStatus = appDb.invoices[index].status;
    appDb.invoices[index].status = approve ? "approved" : "rejected";
    
    // Add activity log
    appDb.logs.unshift({
      id: `log-admin-${Date.now()}`,
      actor: "Administrador ZapAngola",
      action: `${approve ? "Aprovou" : "Rejeitou"} comprovativo de pagamento da empresa para fatura ${invoiceId}`,
      timestamp: new Date().toISOString(),
      status: approve ? "success" : "error"
    });

    if (approve && prevStatus !== "approved") {
      appDb.session.plan = "professional";
      appDb.session.isActive = true;
    }
    
    saveDatabase(appDb);
    return res.json({ success: true, appDb });
  }
  res.status(404).json({ error: "Fatura não encontrada." });
});

// Interactive dynamic client simulator
app.post("/api/chat", async (req, res) => {
  const { clientId, clientMessage, forceHandover } = req.body;
  appDb = loadDatabase();

  const clientIndex = appDb.clients.findIndex((c: any) => c.id === clientId);
  if (clientIndex === -1) {
    return res.status(404).json({ error: "Cliente não localizado." });
  }

  const client = appDb.clients[clientIndex];
  
  // Format message additions
  const timestamp = new Date().toISOString();
  
  const clientNewMsg = {
    id: `msg-cl-${Date.now()}`,
    sender: "client" as const,
    content: clientMessage,
    timestamp,
    status: "read" as const
  };

  client.messages.push(clientNewMsg);
  client.lastContactAt = timestamp;

  // Check if WhatsApp connection is active and determine selected responder mode
  const isConnectionActive = appDb.connection && appDb.connection.status === "connected";
  const responderMode = appDb.connection && appDb.connection.responderMode || "ai";

  if (!isConnectionActive) {
    const aiReplyText = "*Aviso de Conexão (WhatsApp):* A Megan ou o fluxo automático estão offline porque o canal de WhatsApp está desconectado. Vá ao menu 'Conexões' para synchronizar um telemóvel escaneando o QR Code.";
    const aiNewMsg = {
      id: `msg-ai-${Date.now()}`,
      sender: "human" as const,
      content: aiReplyText,
      timestamp: new Date().toISOString(),
      status: "sent" as const
    };
    client.messages.push(aiNewMsg);
    saveDatabase(appDb);
    return res.json({ success: true, appDb, answer: aiReplyText, sender: "human" });
  }

  // 1. MANUAL KANBAN ROUTE
  if (responderMode === "human") {
    const aiReplyText = "*Atendimento Humano Ativo:* Olá! O auto-responder inteligente está desligado para este número de WhatsApp. O seu contacto foi listado na nossa fila manual de Luanda e um dos nossos assessores logo responderá a todas as suas dúvidas.";
    const aiNewMsg = {
      id: `msg-ai-${Date.now()}`,
      sender: "human" as const,
      content: aiReplyText,
      timestamp: new Date().toISOString(),
      status: "sent" as const
    };
    client.messages.push(aiNewMsg);
    saveDatabase(appDb);
    return res.json({ success: true, appDb, answer: aiReplyText, sender: "human" });
  }

  // 2. n8n AUTOMATION RUNTIME ROUTE
  if (responderMode === "n8n") {
    const nodesList = appDb.workflow || [];
    let replyContent = "";

    if (nodesList.length === 0) {
      replyContent = "O modo de resposta n8n está ativado, mas nenhum bloco de conversa foi mapeado nos 'Fluxos de Conversas'. Por favor, desenhe uma automação.";
    } else {
      // Witty keyword router simulating node transitions
      if (clientMessage.includes("1")) {
        replyContent = "Mapeamento recebido da Opção [1] no n8n. Aqui estão os artigos do nosso catálogo comercial:\n\n" + 
          appDb.products.map((p: any) => `🛍️ *${p.name}* — ${p.price.toLocaleString('pt-PT')} KZ\n_${p.description}_`).join("\n\n");
      } else if (clientMessage.includes("2")) {
        replyContent = "Mapeamento recebido da Opção [2] no n8n. Conheça as opções de agendamento do nosso salão de beleza:\n\n" + 
          appDb.services.map((s: any) => `💅 *${s.name}* — ${s.price.toLocaleString('pt-PT')} KZ (Tempo: ${s.duration}min)`).join("\n\n");
      } else if (
        clientMessage.toLowerCase().includes("humano") || 
        clientMessage.toLowerCase().includes("ajuda") || 
        clientMessage.toLowerCase().includes("ruth") || 
        clientMessage.includes("3")
      ) {
        replyContent = "Direcionando a sua dúvida diretamente para a atendente de plantão *Ruth Faustino* na nossa boutique em Talatona. Um atendente humano assumirá o chat a seguir.";
        
        // n8n trigger moves stage in CRM
        client.stage = "negotiation";
        appDb.logs.unshift({
          id: `log-n8n-${Date.now()}`,
          actor: "Motor n8n Flow",
          action: `Etapa do lead "${client.name}" alterada para [Em Negociação] automaticamente via nó de Controlador de Chat`,
          timestamp: new Date().toISOString(),
          status: "info"
        });
      } else {
        // Fallback to whichever is the customized descriptive "Menu" or "Conteúdo" node
        const descriptiveNode = nodesList.find((n: any) => n.type === "Menu" || n.type === "Conteúdo");
        if (descriptiveNode) {
          replyContent = descriptiveNode.content;
        } else {
          replyContent = "Olá! Obrigado pelo contacto com a Ginga Fashion. O fluxo de automação programado via n8n está ativo!\n\n👉 Responda com *[1]* para ver os produtos da loja\n👉 Responda com *[2]* para consultar o salão\n👉 Responda com *[3]* para solicitar atendente";
        }
      }

      // background Node tagging simulation with physical impact on clients
      const labelNode = nodesList.find((n: any) => n.type === "Etiqueta");
      if (labelNode && labelNode.content) {
        const cleanTag = labelNode.content.trim();
        if (!client.tags.includes(cleanTag)) {
          client.tags.push(cleanTag);
          appDb.logs.unshift({
            id: `log-tag-n8n-${Date.now()}`,
            actor: "Motor n8n Flow",
            action: `Etiqueta [${cleanTag}] vinculada à ficha de "${client.name}" via nó de Remarketing programado`,
            timestamp: new Date().toISOString(),
            status: "success"
          });
          replyContent += `\n\n🎯 *[Sua Tag Aplicada]*: Seu perfil de compras foi marcado como "${cleanTag}"!`;
        }
      }
    }

    const aiReplyText = `*🤖 [Automação n8n Comercial]*\n\n${replyContent}`;
    const aiNewMsg = {
      id: `msg-ai-${Date.now()}`,
      sender: "ai" as const,
      content: aiReplyText,
      timestamp: new Date().toISOString(),
      status: "sent" as const
    };
    client.messages.push(aiNewMsg);
    
    // Increment message trigger in stats
    stats.totalMessagesSent += 1;
    saveDatabase(appDb);
    return res.json({ success: true, appDb, answer: aiReplyText, sender: "ai" });
  }

  // 3. AI MEGAN AGENT ROUTER (legacy fallback if isAiActive is kept)
  const isAiActive = appDb.connection && appDb.connection.isAiResponderActive !== false;
  if (!isAiActive) {
    const aiReplyText = "*Assistente Artificial em Pausa:* A IA Megan foi desativada no painel. Responda alterando para IA ou n8n nas conexões para restaurar as respostas programáticas.";
    const aiNewMsg = {
      id: `msg-ai-${Date.now()}`,
      sender: "human" as const,
      content: aiReplyText,
      timestamp: new Date().toISOString(),
      status: "sent" as const
    };
    client.messages.push(aiNewMsg);
    saveDatabase(appDb);
    return res.json({ success: true, appDb, answer: aiReplyText, sender: "human" });
  }
  
  // Check if forceHandover is triggered or if bypass keywords are matched
  const keywords = appDb.training.humanBypassKeywords
    .toLowerCase()
    .split(",")
    .map((k: string) => k.trim())
    .filter(Boolean);

  const matchedKeyword = keywords.find((k: string) => clientMessage.toLowerCase().includes(k)) || forceHandover;

  let aiReplyText = "";

  if (matchedKeyword) {
    aiReplyText = "*Transição Humana:* Obrigado pelo contacto! Compreendi a sua necessidade. Estou a transferir o seu atendimento para um de nossos atendentes humanos na boutique. Por favor, aguarde um momento que já fala com a nossa colega Ruth.";
    
    const aiNewMsg = {
      id: `msg-ai-${Date.now()}`,
      sender: "human" as const, // Handed off to human representant
      content: aiReplyText,
      timestamp: new Date().toISOString(),
      status: "sent" as const
    };
    
    client.messages.push(aiNewMsg);
    
    // Log handoff
    appDb.logs.unshift({
      id: `log-ho-${Date.now()}`,
      actor: client.name,
      action: `Transição automática para atendimento humano ativada devido à frase: "${clientMessage.slice(0, 30)}..."`,
      timestamp: new Date().toISOString(),
      status: "warning"
    });
    
    saveDatabase(appDb);
    return res.json({ success: true, appDb, answer: aiReplyText, sender: "human" });
  }

  // Run Real AI or Fallback
  if (ai) {
    try {
      // Build catalog texts
      const catalogProducts = appDb.products.map((p: any) => 
        `- Nome: ${p.name}, Categoria: ${p.category}, Preço: ${p.price} KZ, Descrição: ${p.description}, Estoque: ${p.stock} unidades`
      ).join("\n");

      const catalogServices = appDb.services.map((s: any) => 
        `- Serviço: ${s.name}, Preço: ${s.price} KZ, Duração: ${s.duration} mins, Disponível: ${s.availability}`
      ).join("\n");

      const faqList = appDb.training.faqs.map((f: any) => 
        `Pergunta: ${f.question}\nResposta: ${f.answer}`
      ).join("\n\n");

      // Build extra components from AI Training
      const botTone = appDb.training.botTone || "friendly";
      const systemDirectives = appDb.training.systemDirectives || "";
      const knowledgeDocs = appDb.training.knowledgeDocs || [];
      const knowledgeListText = knowledgeDocs.map((kd: any) => 
        `- Documento [${kd.title}]: ${kd.content}`
      ).join("\n") || "Sem documentos ou regulamentos adicionais.";

      const ibanDetails = appDb.training.ibanDetails || "";
      const qualificationQuestions = appDb.training.qualificationQuestions || "";
      const customGreeting = appDb.training.customGreeting || "";
      const competitorGuidelines = appDb.training.competitorGuidelines || "";

      // Build chat context
      const textContext = `
Você é o assistente virtual inteligente oficial da empresa angolana "${appDb.company.name}".
Tipo de empresa: ${appDb.company.category} (${appDb.company.sector}).
Localização da empresa: ${appDb.company.address}.
Contacto Telefónico: ${appDb.company.phone}.
Canal WhatsApp Comercial: ${appDb.company.whatsappNumber}.

Siga RIGOROSAMENTE estas instruções:
1. Responda ao cliente com base APENAS nas informações oficiais abaixo. Se perguntarem algo indisponível, responda de forma profissional e carinhosa, mas sem inventar dados.
2. Fale em Português Angolano padrão de forma calorosa, educada e prestativa. Pode usar palavras simpáticas locais de Angola (como 'olá', 'boa tarde/dia', 'mano', 'manas', 'estimado(a)') mas de forma profissional.
3. Formate TODAS as saídas utilizando formatações do WhatsApp: use asteriscos para botar termos, preços e ofertas em negrito (por exemplo, escreva *samakaka*, *18.500 KZ*, *Talatona*, *motoboy*).
4. Todas as moedas e valores devem vir em Kwanzas e formatados de forma nacional como "KZ" ou "Kwanzas" (por exemplo: *12.500 KZ*, *3.500 KZ*). Nunca use Euros (€) nem Reais (R$).
5. Se o cliente manifestar intenção de agendar um serviço, peça o nome do serviço, o horário pretendido e diga que um colega entrará em contacto no WhatsApp imediatamente para confirmar a reserva.
6. Se o cliente manifestar intenção de comprar um produto, consulte o catálogo abaixo, forneça o preço na hora, informe a nossa política de entrega e pergunte se quer encomendar.
7. Escreva mensagens curtas e objetivas organizadas em parágrafos simples e limpos. Não escreva textos gigantes em uma linha só. Use emojis de forma moderada e profissional.
8. TOM DE VOZ DE RESPOSTA ATUAL: O seu tom de voz principal configurado é "${botTone}".
   - Se for "professional": Fale de forma formal, polida, cordata e educada.
   - Se for "friendly": Fale de forma amigável, acolhedora, com emojis simpáticos e clima alegre.
   - Se for "concise": Seja bem curto, breve e altamente objetivo em suas mensagens.
   - Se for "persuasive": Seja altamente persuasive nas oportunidades, destaque vantagens competitivas e convença o cliente a agir.
9. DIRETIVAS ESPECIAS EXTRA DA DIREÇÃO:
${systemDirectives ? systemDirectives : '(Nenhuma diretiva especial configurada)'}

10. SAUDAÇÃO INICIAL PERSONALIZADA:
${customGreeting ? `Se o cliente estiver apenas iniciando a conversa, use esta estrutura de saudação: "${customGreeting}"` : "Diga um olá inicial amigável e refinado."}

11. DETALHES DE IBAN / PAGAMENTOS:
${ibanDetails ? `Ao falar de IBAN, banco, pagamento ou transferência, informe rigorosamente estas coordenadas: ${ibanDetails}` : "Aceitamos transferência BAI/BFA, Unitel Money e Afrimoney."}

12. PERGUNTAS DE QUALIFICAÇÃO DE LEADS:
${qualificationQuestions ? `Tente coletar educadamente estes detalhes durante a conversa para ajudar a equipa comercial: ${qualificationQuestions}` : "Colete o bairro e o nome do cliente."}

13. INSTRUÇÕES SOBRE CONCORRENTES:
${competitorGuidelines ? `Se o cliente mencionar concorrentes ou preços externos, use esta directiva: ${competitorGuidelines}` : "Destaque a nossa qualidade superior e agilidade sem ofender concorrentes."}

--- INFORMAÇÕES GERAIS DA EMPRESA ---
${appDb.training.companyDescription}

--- HORÁRIOS DE ATENDIMENTO ---
${appDb.training.businessHours}

--- POLÍTICA DE ENTREGAS ---
${appDb.training.deliveryPolicy}

--- PERGUNTAS FREQUENTES (FAQ) ---
${faqList}

--- BASE DE CONHECIMENTO ADICIONAL ---
${knowledgeListText}

--- CATÁLOGO DE PRODUTOS ---
${catalogProducts}

--- CATÁLOGO DE SERVIÇOS ---
${catalogServices}

Dica Importante de Tom: Lojas, Clínicas, Barbearias e Restaurantes angolanos amam tratar os clientes com extremo carinho ("Doutor(a)", "Querido(a)", "Estimado(a)").

Histórico recente da conversa com o cliente "${client.name}" (${client.phone}):
${client.messages.map((m: any) => `${m.sender === "client" ? "Cliente" : "Assistente"}: ${m.content}`).join("\n")}
`;

      const instruction = textContext;
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analise as instruções da empresa e responda ao cliente. Mensagem do cliente: ${clientMessage}`,
        config: {
          systemInstruction: instruction,
          temperature: 0.7,
        }
      });

      aiReplyText = response.text || "De momento não consegui obter resposta da inteligência artificial. Por favor, tente novamente.";
    } catch (e: any) {
      console.error("Gemini invocation error:", e);
      aiReplyText = `*Erro da IA:* Peço imensas desculpas, mas tivemos uma oscilação na rede e não pude carregar as minhas respostas inteligentes. O nosso preço do *Vestido Samakaka* é *18.500 KZ* e as unhas custam *7.500 KZ*. Quer agendar para falar direto com a nossa equipa?`;
    }
  } else {
    // Elegant fallback simulation matching the Ginga default data
    const lowered = clientMessage.toLowerCase();
    if (lowered.includes("roupa") || lowered.includes("vestido") || lowered.includes("samakaka")) {
      aiReplyText = "Olá! Sim, temos o belíssimo *Vestido Tradicional Samakaka* em estoque por apenas *18.500 KZ*. Feito com algodão puro de alta qualidade. Quer agendar uma entrega no seu endereço?";
    } else if (lowered.includes("unha") || lowered.includes("manicure") || lowered.includes("estética")) {
      aiReplyText = "Temos sim! O serviço *Manicure & Nail Art Luanda Star* fica por apenas *7.500 KZ* e deixa as suas unhas maravilhosas para qualquer evento. Gostaria de verificar a nossa disponibilidade para agendar amanhã?";
    } else if (lowered.includes("entrega") || lowered.includes("viana") || lowered.includes("kilamba") || lowered.includes("taxa")) {
      aiReplyText = "Entregamos por motoboy ágil em toda Luanda! As taxas são: *Talatona e Benfica (Grátis)*, *Kilamba e Nova Vida (1.500 KZ)*, *Viana e Sambizanga (2.800 KZ)*. Quer que façamos o envio hoje?";
    } else if (lowered.includes("pagar") || lowered.includes("banco") || lowered.includes("iban") || lowered.includes("unitel")) {
      aiReplyText = "Facilitamos os pagamentos de forma simples: via *TPA Multicaixa* na loja, *transferências instantâneas* para o nosso IBAN de Luanda (BAI/BFA), carteira digital *Unitel Money* ou *Afrimoney*. Qual método lhe dá mais jeito?";
    } else {
      aiReplyText = `Estimado(a) *${client.name}*, obrigado pelo seu contacto! Gostaria de consultar o nosso catálogo de *Produtos Ginga*, ver as opções de *Serviços de Salão* ou agendar um atendimento personalizado em Talatona? Digite o que deseja e eu respondo-lhe na hora!`;
    }
  }

  // Create message in database
  const aiNewMsg = {
    id: `msg-ai-${Date.now()}`,
    sender: "ai" as const,
    content: aiReplyText,
    timestamp: new Date().toISOString(),
    status: "sent" as const
  };

  client.messages.push(aiNewMsg);
  
  // Log event
  appDb.logs.unshift({
    id: `log-ev-${Date.now()}`,
    actor: "WhatsApp IA",
    action: `Sucesso: AI respondeu automaticamente à "${client.name}" no WhatsApp.`,
    timestamp: new Date().toISOString(),
    status: "success"
  });

  saveDatabase(appDb);
  res.json({ success: true, appDb, answer: aiReplyText, sender: "ai" });
});

// Start our custom server
async function bootServer() {
  // Vite integration for full-stack build
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite dev server middleware
    app.use(vite.middlewares);
  } else {
    // Serve static frontend assets from dist folder in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`  ZAPANGOLA IA REST SERVER RUNNING ON PORT ${PORT} `);
    console.log(`  Access URL: http://localhost:${PORT}          `);
    console.log(`===============================================`);
  });
}

bootServer().catch((error) => {
  console.error("Critical error starting Express + Vite server:", error);
});
