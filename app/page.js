'use client';
import { useState, useEffect, useRef } from 'react';

// ==================== FORMATAÇÃO ====================
const fmt = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const fmtK = (v) => v >= 1000000 ? `R$ ${(v/1000000).toFixed(1)}M` : v >= 1000 ? `R$ ${(v/1000).toFixed(0)}K` : fmt(v);
const pct = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
const parseNum = (s) => {
  if (!s) return 0;
  const clean = String(s).replace(/[^\d,.-]/g, '').replace(',', '.');
  return parseFloat(clean) || 0;
};

// ==================== PALETA DE CORES ====================
const DEFAULT_PALETTE = {
  primary: '#1e3a5f',
  secondary: '#d4af37',
  accent: '#6366f1',
  success: '#10b981',
  danger: '#ef4444'
};

// ==================== BASE DE DADOS - AÇÕES B3 ====================
const ACOES = {
  // Blue Chips
  PETR4: { nome: 'Petrobras PN', setor: 'Petróleo', preco: 36.80, var: 1.25, dy: 14.2 },
  PETR3: { nome: 'Petrobras ON', setor: 'Petróleo', preco: 40.20, var: 1.18, dy: 13.8 },
  VALE3: { nome: 'Vale ON', setor: 'Mineração', preco: 59.20, var: -0.85, dy: 8.5 },
  ITUB4: { nome: 'Itaú Unibanco PN', setor: 'Bancos', preco: 33.50, var: 0.45, dy: 6.8 },
  ITUB3: { nome: 'Itaú Unibanco ON', setor: 'Bancos', preco: 33.80, var: 0.42, dy: 6.5 },
  BBDC4: { nome: 'Bradesco PN', setor: 'Bancos', preco: 11.90, var: -0.35, dy: 9.2 },
  BBDC3: { nome: 'Bradesco ON', setor: 'Bancos', preco: 10.80, var: -0.38, dy: 9.5 },
  BBAS3: { nome: 'Banco do Brasil ON', setor: 'Bancos', preco: 27.80, var: 0.92, dy: 11.5 },
  ABEV3: { nome: 'Ambev ON', setor: 'Bebidas', preco: 11.45, var: -0.22, dy: 5.8 },
  B3SA3: { nome: 'B3 ON', setor: 'Serviços Fin.', preco: 10.25, var: -0.68, dy: 7.2 },
  WEGE3: { nome: 'WEG ON', setor: 'Bens Industriais', preco: 53.80, var: 1.55, dy: 1.2 },
  RENT3: { nome: 'Localiza ON', setor: 'Locação', preco: 38.50, var: 0.72, dy: 2.8 },
  SUZB3: { nome: 'Suzano ON', setor: 'Papel e Celulose', preco: 55.20, var: -1.12, dy: 3.5 },
  GGBR4: { nome: 'Gerdau PN', setor: 'Siderurgia', preco: 17.80, var: 0.42, dy: 5.2 },
  CSNA3: { nome: 'CSN ON', setor: 'Siderurgia', preco: 10.50, var: -0.65, dy: 8.8 },
  EMBR3: { nome: 'Embraer ON', setor: 'Aviação', preco: 56.40, var: 2.35, dy: 0.8 },
  JBSS3: { nome: 'JBS ON', setor: 'Alimentos', preco: 36.80, var: 1.05, dy: 4.2 },
  LREN3: { nome: 'Lojas Renner ON', setor: 'Varejo', preco: 14.20, var: 0.28, dy: 3.5 },
  MGLU3: { nome: 'Magazine Luiza ON', setor: 'Varejo', preco: 8.50, var: 2.15, dy: 0.0 },
  RADL3: { nome: 'Raia Drogasil ON', setor: 'Varejo Farma', preco: 24.80, var: -0.52, dy: 1.8 },
  PRIO3: { nome: 'PRIO ON', setor: 'Petróleo', preco: 40.20, var: 1.85, dy: 2.5 },
  CSAN3: { nome: 'Cosan ON', setor: 'Energia', preco: 8.90, var: -1.25, dy: 5.8 },
  RAIL3: { nome: 'Rumo ON', setor: 'Logística', preco: 18.60, var: 0.45, dy: 1.2 },
  ELET3: { nome: 'Eletrobras ON', setor: 'Energia Elétrica', preco: 36.50, var: 0.82, dy: 4.5 },
  ELET6: { nome: 'Eletrobras PNB', setor: 'Energia Elétrica', preco: 40.20, var: 0.95, dy: 4.8 },
  CPLE6: { nome: 'Copel PNB', setor: 'Energia Elétrica', preco: 9.80, var: 0.62, dy: 7.5 },
  CMIG4: { nome: 'Cemig PN', setor: 'Energia Elétrica', preco: 10.90, var: 0.55, dy: 12.2 },
  VIVT3: { nome: 'Telefônica Brasil ON', setor: 'Telecom', preco: 51.80, var: 0.22, dy: 5.8 },
  TOTS3: { nome: 'Totvs ON', setor: 'Tecnologia', preco: 28.50, var: 0.95, dy: 1.5 },
  HAPV3: { nome: 'Hapvida ON', setor: 'Saúde', preco: 3.20, var: -1.52, dy: 0.0 },
  RDOR3: { nome: "Rede D'Or ON", setor: 'Saúde', preco: 26.80, var: 0.75, dy: 1.2 },
  EQTL3: { nome: 'Equatorial ON', setor: 'Energia Elétrica', preco: 28.50, var: 0.42, dy: 3.8 },
  SBSP3: { nome: 'Sabesp ON', setor: 'Saneamento', preco: 95.80, var: 1.25, dy: 2.5 },
  KLBN11: { nome: 'Klabin UNT', setor: 'Papel e Celulose', preco: 20.50, var: -0.82, dy: 5.2 },
  TAEE11: { nome: 'Taesa UNT', setor: 'Energia Elétrica', preco: 34.20, var: 0.32, dy: 9.8 },
  SANB11: { nome: 'Santander UNT', setor: 'Bancos', preco: 25.80, var: 0.52, dy: 6.5 },
  ITSA4: { nome: 'Itaúsa PN', setor: 'Holding', preco: 9.85, var: 0.42, dy: 8.2 },
  BBSE3: { nome: 'BB Seguridade ON', setor: 'Seguros', preco: 35.20, var: 0.85, dy: 8.5 },
  ENEV3: { nome: 'Eneva ON', setor: 'Energia', preco: 12.80, var: 0.65, dy: 0.0 },
  BPAC11: { nome: 'BTG Pactual UNT', setor: 'Bancos', preco: 32.50, var: 1.12, dy: 3.2 },
  ASAI3: { nome: 'Assaí ON', setor: 'Varejo', preco: 6.80, var: -0.92, dy: 2.8 },
  BEEF3: { nome: 'Minerva ON', setor: 'Alimentos', preco: 5.20, var: 0.58, dy: 8.5 },
  MRFG3: { nome: 'Marfrig ON', setor: 'Alimentos', preco: 18.50, var: 1.25, dy: 5.2 },
  UGPA3: { nome: 'Ultrapar ON', setor: 'Distribuição', preco: 22.30, var: 0.68, dy: 4.5 },
  VBBR3: { nome: 'Vibra ON', setor: 'Distribuição', preco: 20.80, var: 0.55, dy: 6.2 },
  CCRO3: { nome: 'CCR ON', setor: 'Concessões', preco: 12.50, var: 0.32, dy: 4.8 },
  ECOR3: { nome: 'Ecorodovias ON', setor: 'Concessões', preco: 13.80, var: 0.45, dy: 3.2 },
  AZUL4: { nome: 'Azul PN', setor: 'Aviação', preco: 4.20, var: -2.35, dy: 0.0 },
  GOLL4: { nome: 'Gol PN', setor: 'Aviação', preco: 1.85, var: -3.15, dy: 0.0 },
  CYRE3: { nome: 'Cyrela ON', setor: 'Construção', preco: 21.50, var: 0.72, dy: 5.8 },
  MRVE3: { nome: 'MRV ON', setor: 'Construção', preco: 6.80, var: -0.88, dy: 2.5 },
  COGN3: { nome: 'Cogna ON', setor: 'Educação', preco: 1.45, var: -1.35, dy: 0.0 },
  YDUQ3: { nome: 'Yduqs ON', setor: 'Educação', preco: 11.20, var: 0.45, dy: 3.2 },
};

// ==================== BASE DE DADOS - FIIs ====================
const FIIS = {
  // Logística
  HGLG11: { nome: 'CSHG Logística', segmento: 'Logística', preco: 156.80, var: 0.32, dy: 8.8, pvp: 0.92 },
  XPLG11: { nome: 'XP Log', segmento: 'Logística', preco: 96.50, var: 0.55, dy: 9.5, pvp: 0.88 },
  VILG11: { nome: 'Vinci Logística', segmento: 'Logística', preco: 93.20, var: 0.42, dy: 9.2, pvp: 0.85 },
  BTLG11: { nome: 'BTG Log', segmento: 'Logística', preco: 97.80, var: 0.28, dy: 8.9, pvp: 0.90 },
  LVBI11: { nome: 'VBI Logístico', segmento: 'Logística', preco: 108.80, var: 0.38, dy: 8.5, pvp: 0.88 },
  // Shoppings
  HGBS11: { nome: 'Hedge Brasil Shopping', segmento: 'Shoppings', preco: 195.50, var: 0.35, dy: 8.2, pvp: 0.78 },
  XPML11: { nome: 'XP Malls', segmento: 'Shoppings', preco: 100.80, var: 0.42, dy: 9.0, pvp: 0.82 },
  VISC11: { nome: 'Vinci Shopping', segmento: 'Shoppings', preco: 113.50, var: 0.25, dy: 8.5, pvp: 0.80 },
  HSML11: { nome: 'HSI Mall', segmento: 'Shoppings', preco: 83.20, var: 0.38, dy: 9.5, pvp: 0.75 },
  MALL11: { nome: 'Malls Brasil', segmento: 'Shoppings', preco: 100.50, var: 0.25, dy: 8.8, pvp: 0.78 },
  // Lajes Corporativas
  KNRI11: { nome: 'Kinea Renda Imob', segmento: 'Lajes Corp.', preco: 140.50, var: 0.15, dy: 8.0, pvp: 0.72 },
  HGRE11: { nome: 'CSHG Real Estate', segmento: 'Lajes Corp.', preco: 125.80, var: 0.12, dy: 8.2, pvp: 0.68 },
  BRCR11: { nome: 'BC Fund', segmento: 'Lajes Corp.', preco: 52.50, var: -0.22, dy: 10.5, pvp: 0.55 },
  PVBI11: { nome: 'VBI Prime', segmento: 'Lajes Corp.', preco: 85.20, var: 0.22, dy: 9.8, pvp: 0.75 },
  GTWR11: { nome: 'Green Towers', segmento: 'Lajes Corp.', preco: 72.50, var: 0.18, dy: 9.5, pvp: 0.70 },
  HGPO11: { nome: 'CSHG Prime', segmento: 'Lajes Corp.', preco: 265.50, var: 0.12, dy: 7.5, pvp: 0.85 },
  // Papel (CRIs)
  MXRF11: { nome: 'Maxi Renda', segmento: 'Papel', preco: 9.85, var: -0.18, dy: 12.5, pvp: 0.95 },
  KNCR11: { nome: 'Kinea Rendimentos', segmento: 'Papel', preco: 100.20, var: 0.22, dy: 11.2, pvp: 0.98 },
  RECR11: { nome: 'REC Recebíveis', segmento: 'Papel', preco: 84.50, var: 0.12, dy: 11.8, pvp: 0.92 },
  IRDM11: { nome: 'Iridium Recebíveis', segmento: 'Papel', preco: 76.80, var: -0.35, dy: 12.0, pvp: 0.88 },
  CPTS11: { nome: 'Capitânia Securities', segmento: 'Papel', preco: 80.50, var: -0.25, dy: 12.2, pvp: 0.90 },
  HGCR11: { nome: 'CSHG Recebíveis', segmento: 'Papel', preco: 100.80, var: 0.18, dy: 10.8, pvp: 0.95 },
  KNIP11: { nome: 'Kinea Índices', segmento: 'Papel', preco: 88.50, var: 0.08, dy: 11.0, pvp: 0.92 },
  VRTA11: { nome: 'Fator Verita', segmento: 'Papel', preco: 86.80, var: 0.28, dy: 11.5, pvp: 0.90 },
  VGIP11: { nome: 'Valora CRI', segmento: 'Papel', preco: 88.20, var: 0.15, dy: 11.8, pvp: 0.91 },
  RBRR11: { nome: 'RBR Rendimento', segmento: 'Papel', preco: 85.50, var: 0.22, dy: 12.0, pvp: 0.89 },
  // Fundos de Fundos
  BCFF11: { nome: 'BTG Pactual FoF', segmento: 'FoF', preco: 67.50, var: -0.32, dy: 10.8, pvp: 0.82 },
  RBRF11: { nome: 'RBR Alpha', segmento: 'FoF', preco: 72.80, var: 0.22, dy: 10.2, pvp: 0.85 },
  HFOF11: { nome: 'Hedge TOP FOFII', segmento: 'FoF', preco: 68.50, var: 0.15, dy: 10.5, pvp: 0.80 },
  KFOF11: { nome: 'Kinea FoF', segmento: 'FoF', preco: 95.20, var: 0.18, dy: 9.8, pvp: 0.88 },
  // Híbridos e Agro
  RBRP11: { nome: 'RBR Properties', segmento: 'Híbrido', preco: 52.80, var: -0.42, dy: 10.2, pvp: 0.65 },
  TGAR11: { nome: 'TG Ativo Real', segmento: 'Híbrido', preco: 115.20, var: 0.45, dy: 11.2, pvp: 0.95 },
  RZTR11: { nome: 'Riza Terrax', segmento: 'Agro', preco: 90.20, var: 0.52, dy: 10.5, pvp: 0.88 },
  KNCA11: { nome: 'Kinea Crédito Agro', segmento: 'Agro', preco: 98.50, var: 0.28, dy: 10.8, pvp: 0.92 },
};

// ==================== BASE DE DADOS - FUNDOS ====================
const FUNDOS = {
  '97929213000134': { nome: 'Alaska Black FIC FIA II', classe: 'Ações', gestor: 'Alaska Asset', rentMes: 2.15, rentAno: 18.5, rent12m: 22.8 },
  '29423059000185': { nome: 'Verde AM Dividendos FIC FIA', classe: 'Ações', gestor: 'Verde Asset', rentMes: 1.82, rentAno: 15.2, rent12m: 19.5 },
  '11314664000130': { nome: 'SPX Nimitz FIC FIM', classe: 'Multimercado', gestor: 'SPX Capital', rentMes: 1.25, rentAno: 14.8, rent12m: 16.2 },
  '18391138000118': { nome: 'Kapitalo Kappa FIC FIM', classe: 'Multimercado', gestor: 'Kapitalo', rentMes: 0.95, rentAno: 12.5, rent12m: 14.8 },
  '09143435000136': { nome: 'Adam Macro II FIC FIM', classe: 'Multimercado', gestor: 'Adam Capital', rentMes: 1.12, rentAno: 13.8, rent12m: 15.5 },
  '73232530000139': { nome: 'Verde FIC FIM', classe: 'Multimercado', gestor: 'Verde Asset', rentMes: 1.18, rentAno: 14.5, rent12m: 16.8 },
  '13958690000138': { nome: 'Bahia AM Maraú FIC FIM', classe: 'Multimercado', gestor: 'Bahia Asset', rentMes: 0.85, rentAno: 11.2, rent12m: 13.2 },
  '22567594000103': { nome: 'Legacy Capital FIC FIM', classe: 'Multimercado', gestor: 'Legacy Capital', rentMes: 1.05, rentAno: 12.8, rent12m: 14.5 },
  '18600711000181': { nome: 'Kinea Chronos FIC FIM', classe: 'Multimercado', gestor: 'Kinea', rentMes: 0.98, rentAno: 13.2, rent12m: 15.2 },
  '17157758000172': { nome: 'Ibiuna Hedge STH FIC FIM', classe: 'Multimercado', gestor: 'Ibiuna', rentMes: 0.88, rentAno: 11.8, rent12m: 13.8 },
  '10400192000108': { nome: 'XP Macro FIC FIM', classe: 'Multimercado', gestor: 'XP Asset', rentMes: 0.92, rentAno: 12.2, rent12m: 14.0 },
  '08956682000118': { nome: 'ARX Income FIC RF', classe: 'Renda Fixa', gestor: 'ARX Investimentos', rentMes: 1.02, rentAno: 12.8, rent12m: 13.5 },
  '31547738000152': { nome: 'ARX Elbrus FIC FIM', classe: 'Multimercado', gestor: 'ARX Investimentos', rentMes: 0.95, rentAno: 11.5, rent12m: 13.2 },
  '09241277000129': { nome: 'JGP Strategy FIC FIM', classe: 'Multimercado', gestor: 'JGP', rentMes: 0.78, rentAno: 10.8, rent12m: 12.5 },
  '14887507000100': { nome: 'Occam Retorno Absoluto FIC FIM', classe: 'Multimercado', gestor: 'Occam Brasil', rentMes: 0.92, rentAno: 11.8, rent12m: 13.5 },
  '35929946000104': { nome: 'Moat Capital FIC FIA', classe: 'Ações', gestor: 'Moat Capital', rentMes: 1.55, rentAno: 14.2, rent12m: 17.8 },
  '26668624000102': { nome: 'Constellation Compounders FIC FIA', classe: 'Ações', gestor: 'Constellation', rentMes: 1.42, rentAno: 13.8, rent12m: 16.5 },
  '41587730000185': { nome: 'Absolute Vertex FIC FIM', classe: 'Multimercado', gestor: 'Absolute', rentMes: 0.82, rentAno: 10.5, rent12m: 12.2 },
  '06916384000173': { nome: 'Dynamo Cougar FIC FIA', classe: 'Ações', gestor: 'Dynamo', rentMes: 1.65, rentAno: 16.5, rent12m: 20.2 },
  '03319016000150': { nome: 'Atmos Ações FIC FIA', classe: 'Ações', gestor: 'Atmos Capital', rentMes: 1.78, rentAno: 17.2, rent12m: 21.5 },
};

// ==================== APIs BCB ====================
async function fetchFocus() {
  const year = new Date().getFullYear() + 1;
  const result = {};
  const indicators = ['Selic', 'IPCA', 'PIB Total', 'Câmbio'];
  
  for (const ind of indicators) {
    try {
      const url = `https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$filter=Indicador eq '${ind}' and DataReferencia eq '${year}'&$orderby=Data desc&$top=1&$format=json`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.value && data.value[0]) {
        result[ind] = data.value[0].Mediana;
      }
    } catch (error) {
      console.log('Erro ao buscar Focus:', ind);
    }
  }
  return result;
}

async function fetchCDI() {
  try {
    const response = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4189/dados/ultimos/1?formato=json');
    const data = await response.json();
    if (data && data[0]) {
      return parseFloat(data[0].valor);
    }
  } catch (error) {
    console.log('Erro ao buscar CDI');
  }
  return 14.25;
}

// ==================== FUNÇÕES DE BUSCA ====================
function buscarAcao(ticker) {
  const t = ticker.toUpperCase().trim();
  if (ACOES[t]) {
    return { ticker: t, ...ACOES[t] };
  }
  return null;
}

function buscarFII(ticker) {
  const t = ticker.toUpperCase().trim();
  if (FIIS[t]) {
    return { ticker: t, ...FIIS[t] };
  }
  return null;
}

function buscarFundo(cnpj) {
  const c = cnpj.replace(/\D/g, '');
  if (FUNDOS[c]) {
    return { cnpj: c, ...FUNDOS[c] };
  }
  return null;
}

// ==================== COMPONENTE PRINCIPAL ====================
export default function Home() {
  // Estados
  const [portfolio, setPortfolio] = useState([
    { id: 1, produto: '', taxa: '', juros: 'Mensal', tributacao: 'ISENTO', prazo: '2026', valor: '' }
  ]);
  const [client, setClient] = useState({
    nome: '',
    idade: '',
    estadoCivil: 'Casado',
    perfilRisco: 'Moderado',
    horizonte: 'Longo Prazo'
  });
  const [acoes, setAcoes] = useState([]);
  const [fiis, setFiis] = useState([]);
  const [fundos, setFundos] = useState([]);
  
  // Inputs
  const [tickerInput, setTickerInput] = useState('');
  const [qtdAcaoInput, setQtdAcaoInput] = useState('100');
  const [fiiInput, setFiiInput] = useState('');
  const [qtdFiiInput, setQtdFiiInput] = useState('100');
  const [cnpjInput, setCnpjInput] = useState('');
  const [valorFundoInput, setValorFundoInput] = useState('');
  
  // UI
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [generating, setGenerating] = useState(false);
  const [focus, setFocus] = useState({});
  const [cdi, setCdi] = useState(14.25);
  const [tab, setTab] = useState('cliente');
  const [logoPreview, setLogoPreview] = useState(null);
  const [palette, setPalette] = useState(DEFAULT_PALETTE);
  const [showPalette, setShowPalette] = useState(false);
  const logoRef = useRef(null);

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      const [focusData, cdiData] = await Promise.all([fetchFocus(), fetchCDI()]);
      setFocus(focusData);
      setCdi(cdiData);
    };
    loadData();
  }, []);

  // Handlers básicos
  const showMsg = (text, type = 'error') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
  };

  const addRowRF = () => {
    setPortfolio([...portfolio, {
      id: Date.now(),
      produto: '',
      taxa: '',
      juros: 'Mensal',
      tributacao: 'ISENTO',
      prazo: '2026',
      valor: ''
    }]);
  };

  const removeRowRF = (id) => {
    if (portfolio.length > 1) {
      setPortfolio(portfolio.filter(p => p.id !== id));
    }
  };

  const updateRowRF = (id, field, value) => {
    setPortfolio(portfolio.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const updateClient = (field, value) => {
    setClient(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // ==================== ADICIONAR AÇÃO ====================
  const adicionarAcao = () => {
    const ticker = tickerInput.toUpperCase().trim();
    
    if (!ticker) {
      showMsg('Digite um ticker');
      return;
    }
    
    // Verificar se já existe na carteira
    if (acoes.find(a => a.ticker === ticker)) {
      showMsg(`${ticker} já está na carteira`);
      return;
    }
    
    // Buscar na base de dados
    const acao = buscarAcao(ticker);
    
    if (acao) {
      const qtd = parseInt(qtdAcaoInput) || 100;
      const novaAcao = {
        ...acao,
        quantidade: qtd,
        valorTotal: acao.preco * qtd
      };
      setAcoes([...acoes, novaAcao]);
      setTickerInput('');
      setQtdAcaoInput('100');
      showMsg(`${ticker} adicionado com sucesso!`, 'success');
    } else {
      const disponiveis = Object.keys(ACOES).slice(0, 15).join(', ');
      showMsg(`Ticker "${ticker}" não encontrado. Disponíveis: ${disponiveis}...`);
    }
  };

  // ==================== ADICIONAR FII ====================
  const adicionarFII = () => {
    const ticker = fiiInput.toUpperCase().trim();
    
    if (!ticker) {
      showMsg('Digite um ticker de FII');
      return;
    }
    
    // Verificar se já existe na carteira
    if (fiis.find(f => f.ticker === ticker)) {
      showMsg(`${ticker} já está na carteira`);
      return;
    }
    
    // Buscar na base de dados
    const fii = buscarFII(ticker);
    
    if (fii) {
      const qtd = parseInt(qtdFiiInput) || 100;
      const novoFII = {
        ...fii,
        quantidade: qtd,
        valorTotal: fii.preco * qtd
      };
      setFiis([...fiis, novoFII]);
      setFiiInput('');
      setQtdFiiInput('100');
      showMsg(`${ticker} adicionado com sucesso!`, 'success');
    } else {
      const disponiveis = Object.keys(FIIS).slice(0, 15).join(', ');
      showMsg(`FII "${ticker}" não encontrado. Disponíveis: ${disponiveis}...`);
    }
  };

  // ==================== ADICIONAR FUNDO ====================
  const adicionarFundo = () => {
    const cnpjLimpo = cnpjInput.replace(/\D/g, '');
    
    if (!cnpjLimpo || cnpjLimpo.length < 14) {
      showMsg('Digite um CNPJ válido (14 dígitos)');
      return;
    }
    
    // Verificar se já existe na carteira
    if (fundos.find(f => f.cnpj === cnpjLimpo)) {
      showMsg('Este fundo já está na carteira');
      return;
    }
    
    // Buscar na base de dados
    const fundo = buscarFundo(cnpjLimpo);
    
    if (fundo) {
      const valor = parseNum(valorFundoInput) || 10000;
      const novoFundo = {
        ...fundo,
        valorInvestido: valor
      };
      setFundos([...fundos, novoFundo]);
      setCnpjInput('');
      setValorFundoInput('');
      showMsg(`${fundo.nome} adicionado!`, 'success');
    } else {
      showMsg('CNPJ não encontrado. Exemplos: 97929213000134 (Alaska), 11314664000130 (SPX), 73232530000139 (Verde)');
    }
  };

  // Remover itens
  const removerAcao = (ticker) => setAcoes(acoes.filter(a => a.ticker !== ticker));
  const removerFII = (ticker) => setFiis(fiis.filter(f => f.ticker !== ticker));
  const removerFundo = (cnpj) => setFundos(fundos.filter(f => f.cnpj !== cnpj));

  // ==================== CÁLCULOS ====================
  const totalRF = portfolio.reduce((sum, p) => sum + parseNum(p.valor), 0);
  const totalAcoes = acoes.reduce((sum, a) => sum + a.valorTotal, 0);
  const totalFIIs = fiis.reduce((sum, f) => sum + f.valorTotal, 0);
  const totalFundos = fundos.reduce((sum, f) => sum + f.valorInvestido, 0);
  const patrimonio = totalRF + totalAcoes + totalFIIs + totalFundos;
  
  const ativosRF = portfolio.filter(p => p.produto && parseNum(p.valor) > 0);
  const isentos = ativosRF.filter(p => p.tributacao === 'ISENTO').reduce((s, p) => s + parseNum(p.valor), 0) + totalFIIs;
  const percIsento = patrimonio > 0 ? Math.round((isentos / patrimonio) * 100) : 0;
  const totalAtivos = ativosRF.length + acoes.length + fiis.length + fundos.length;
  const isValid = totalAtivos > 0 && patrimonio > 0;

  // Projeções
  const projecoes = (() => {
    const anos = [2025, 2026, 2027, 2028, 2029, 2030, 2031];
    const taxas = {
      otimista: [0.155, 0.14, 0.13, 0.12, 0.115, 0.11, 0.105],
      base: [0.145, 0.12, 0.105, 0.10, 0.10, 0.10, 0.10],
      conservador: [0.125, 0.105, 0.09, 0.085, 0.08, 0.08, 0.08]
    };
    let o = patrimonio, b = patrimonio, c = patrimonio;
    return anos.map((ano, i) => {
      if (i > 0) {
        o *= (1 + taxas.otimista[i]);
        b *= (1 + taxas.base[i]);
        c *= (1 + taxas.conservador[i]);
      }
      return { ano, otimista: Math.round(o), base: Math.round(b), conservador: Math.round(c) };
    });
  })();
  
  const projFinal = projecoes[projecoes.length - 1];
  const disclaimer = `Este relatório tem caráter informativo e não constitui oferta ou recomendação de investimento. Rentabilidade passada não garante resultados futuros. Consulte um profissional qualificado.`;

  // ==================== GERAR PDF ====================
  const gerarPDF = async () => {
    setGenerating(true);
    try {
      const { jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();
      const M = 12;
      let y = 0;

      // Converter hex para RGB
      const hex2rgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [0, 0, 0];
      };

      const P = hex2rgb(palette.primary);
      const S = hex2rgb(palette.secondary);
      const A = hex2rgb(palette.accent);
      const G = hex2rgb(palette.success);
      const D = hex2rgb(palette.danger);
      const WHITE = [255, 255, 255];
      const GRAY = [120, 120, 120];
      const LIGHT = [245, 245, 245];

      const dataAtual = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

      // Header
      const drawHeader = () => {
        pdf.setFillColor(...P);
        pdf.rect(0, 0, W, 24, 'F');
        pdf.setFillColor(...S);
        pdf.rect(0, 24, W, 1.5, 'F');
        
        if (logoPreview) {
          try { pdf.addImage(logoPreview, 'PNG', M, 4, 22, 16); } catch (e) {}
        } else {
          pdf.setTextColor(...WHITE);
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text('DAMA', M, 12);
          pdf.setFontSize(6);
          pdf.setTextColor(...S);
          pdf.text('INVESTIMENTOS', M, 17);
        }
        
        pdf.setTextColor(...WHITE);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Relatório de Portfólio', W - M, 10, { align: 'right' });
        pdf.setFontSize(8);
        pdf.text(client.nome || 'Cliente', W - M, 16, { align: 'right' });
        pdf.setFontSize(6);
        pdf.setTextColor(200, 200, 200);
        pdf.text(dataAtual, W - M, 21, { align: 'right' });
        y = 32;
      };

      // Footer
      const drawFooter = (page, total) => {
        pdf.setFillColor(...P);
        pdf.rect(0, H - 8, W, 8, 'F');
        pdf.setTextColor(...WHITE);
        pdf.setFontSize(5);
        pdf.text('DAMA | Dados: BCB Focus, B3', W / 2, H - 3, { align: 'center' });
        pdf.text(`${page}/${total}`, W - M, H - 3, { align: 'right' });
      };

      const newPage = () => { pdf.addPage(); drawHeader(); };
      const checkY = (needed) => { if (y + needed > H - 14) { newPage(); return true; } return false; };
      
      const section = (title) => {
        checkY(12);
        pdf.setFillColor(...S);
        pdf.rect(M, y, W - M * 2, 0.4, 'F');
        y += 4;
        pdf.setTextColor(...P);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(title, M, y);
        y += 6;
      };

      // === PÁGINA 1 ===
      drawHeader();
      
      pdf.setTextColor(...P);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RESUMO EXECUTIVO', M, y);
      y += 7;

      // Cards
      const cardW = (W - M * 2 - 9) / 4;
      const cardH = 18;
      const cards = [
        ['PATRIMÔNIO', fmtK(patrimonio), `${totalAtivos} ativos`],
        ['RENDA FIXA', fmtK(totalRF), `${ativosRF.length} títulos`],
        ['RENDA VAR.', fmtK(totalAcoes + totalFIIs), `${acoes.length + fiis.length}`],
        ['FUNDOS', fmtK(totalFundos), `${fundos.length}`]
      ];
      
      cards.forEach((c, i) => {
        const x = M + i * (cardW + 3);
        pdf.setFillColor(...A);
        pdf.roundedRect(x, y, cardW, cardH, 2, 2, 'F');
        pdf.setTextColor(...WHITE);
        pdf.setFontSize(5);
        pdf.text(c[0], x + 2, y + 5);
        pdf.setFontSize(c[1].length > 12 ? 8 : 10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(c[1], x + 2, y + 11);
        pdf.setFontSize(5);
        pdf.text(c[2], x + 2, y + 15);
      });
      y += cardH + 8;

      // Perfil
      section('PERFIL DO INVESTIDOR');
      const perfil = [
        ['Nome', client.nome || 'N/D'],
        ['Idade', client.idade ? `${client.idade} anos` : 'N/D'],
        ['Estado Civil', client.estadoCivil],
        ['Perfil', client.perfilRisco],
        ['Horizonte', client.horizonte]
      ];
      perfil.forEach(([k, v]) => {
        pdf.setTextColor(...GRAY);
        pdf.setFontSize(7);
        pdf.text(`${k}:`, M, y);
        pdf.setTextColor(...P);
        pdf.text(v, M + 22, y);
        y += 4.5;
      });
      y += 4;

      // Alocação
      section('ALOCAÇÃO POR CLASSE');
      const alocacoes = [
        [totalRF, 'Renda Fixa', A],
        [totalAcoes, 'Ações', G],
        [totalFIIs, 'FIIs', hex2rgb('#f59e0b')],
        [totalFundos, 'Fundos', D]
      ].filter(a => a[0] > 0);
      
      alocacoes.forEach(([val, nome, cor]) => {
        const perc = ((val / patrimonio) * 100).toFixed(1);
        const barWidth = Math.max((val / patrimonio) * (W - M * 2 - 55), 2);
        pdf.setTextColor(...P);
        pdf.setFontSize(7);
        pdf.text(nome, M, y + 2.5);
        pdf.setFillColor(230, 230, 230);
        pdf.roundedRect(M + 28, y, W - M * 2 - 55, 4, 1, 1, 'F');
        pdf.setFillColor(...cor);
        pdf.roundedRect(M + 28, y, barWidth, 4, 1, 1, 'F');
        pdf.setTextColor(...GRAY);
        pdf.setFontSize(6);
        pdf.text(`${fmtK(val)} (${perc}%)`, W - M, y + 2.5, { align: 'right' });
        y += 6;
      });
      y += 5;

      // === PÁGINA 2 ===
      newPage();
      
      if (ativosRF.length > 0) {
        section('RENDA FIXA');
        const rfBody = ativosRF.map(p => [p.produto, p.taxa, p.juros, p.tributacao, p.prazo, fmt(parseNum(p.valor))]);
        rfBody.push(['', '', '', '', 'TOTAL', fmt(totalRF)]);
        pdf.autoTable({
          startY: y,
          head: [['Produto', 'Taxa', 'Juros', 'Trib.', 'Prazo', 'Valor']],
          body: rfBody,
          theme: 'striped',
          headStyles: { fillColor: P, fontSize: 6 },
          bodyStyles: { fontSize: 6 },
          margin: { left: M, right: M }
        });
        y = pdf.lastAutoTable.finalY + 6;
      }

      if (acoes.length > 0) {
        checkY(35);
        section('AÇÕES');
        const acoesBody = acoes.map(a => [a.ticker, a.nome.substring(0, 16), a.setor.substring(0, 12), a.quantidade, fmt(a.preco), fmt(a.valorTotal)]);
        acoesBody.push(['', '', '', '', 'TOTAL', fmt(totalAcoes)]);
        pdf.autoTable({
          startY: y,
          head: [['Ticker', 'Empresa', 'Setor', 'Qtd', 'Preço', 'Total']],
          body: acoesBody,
          theme: 'striped',
          headStyles: { fillColor: P, fontSize: 6 },
          bodyStyles: { fontSize: 6 },
          margin: { left: M, right: M }
        });
        y = pdf.lastAutoTable.finalY + 6;
      }

      if (fiis.length > 0) {
        checkY(35);
        section('FUNDOS IMOBILIÁRIOS');
        const fiisBody = fiis.map(f => [f.ticker, f.nome.substring(0, 16), f.segmento.substring(0, 10), f.quantidade, `${f.dy.toFixed(1)}%`, fmt(f.valorTotal)]);
        fiisBody.push(['', '', '', '', 'TOTAL', fmt(totalFIIs)]);
        pdf.autoTable({
          startY: y,
          head: [['Ticker', 'Nome', 'Segmento', 'Qtd', 'DY', 'Total']],
          body: fiisBody,
          theme: 'striped',
          headStyles: { fillColor: P, fontSize: 6 },
          bodyStyles: { fontSize: 6 },
          margin: { left: M, right: M },
          columnStyles: { 4: { textColor: G } }
        });
        y = pdf.lastAutoTable.finalY + 6;
      }

      if (fundos.length > 0) {
        checkY(40);
        section('FUNDOS DE INVESTIMENTO');
        const fundosBody = fundos.map(f => [f.nome.substring(0, 22), f.classe.substring(0, 10), f.gestor.substring(0, 12), pct(f.rentMes), pct(f.rent12m), fmt(f.valorInvestido)]);
        fundosBody.push(['', '', '', '', 'TOTAL', fmt(totalFundos)]);
        pdf.autoTable({
          startY: y,
          head: [['Fundo', 'Classe', 'Gestor', 'Mês', '12M', 'Valor']],
          body: fundosBody,
          theme: 'striped',
          headStyles: { fillColor: P, fontSize: 5 },
          bodyStyles: { fontSize: 5 },
          margin: { left: M, right: M },
          columnStyles: { 0: { cellWidth: 42 }, 3: { textColor: G }, 4: { textColor: G } }
        });
        y = pdf.lastAutoTable.finalY + 6;
      }

      // === PÁGINA 3 ===
      newPage();
      section('CENÁRIO MACROECONÔMICO');
      
      pdf.setFontSize(7);
      pdf.setTextColor(...GRAY);
      pdf.text('Fonte: Banco Central do Brasil - Boletim Focus', M, y);
      y += 5;

      pdf.setTextColor(...P);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.text('BRASIL', M, y);
      y += 5;

      const macroW = (W - M * 2 - 12) / 5;
      const macroData = [
        ['SELIC', `${focus.Selic || 15}%`, 'Projeção'],
        ['IPCA', `${focus.IPCA || 4.4}%`, 'Projeção'],
        ['PIB', `${focus['PIB Total'] || 2.0}%`, 'Projeção'],
        ['Câmbio', `R$ ${focus['Câmbio'] || 5.8}`, 'USD/BRL'],
        ['CDI', `${cdi.toFixed(2)}%`, 'Atual']
      ];
      
      macroData.forEach((m, i) => {
        const x = M + i * (macroW + 3);
        pdf.setFillColor(...LIGHT);
        pdf.roundedRect(x, y, macroW, 14, 1, 1, 'F');
        pdf.setTextColor(...A);
        pdf.setFontSize(5);
        pdf.setFont('helvetica', 'bold');
        pdf.text(m[0], x + 2, y + 4);
        pdf.setTextColor(...P);
        pdf.setFontSize(9);
        pdf.text(m[1], x + 2, y + 9);
        pdf.setTextColor(...GRAY);
        pdf.setFontSize(4);
        pdf.text(m[2], x + 2, y + 12);
      });
      y += 20;

      section('PROJEÇÃO DE CRESCIMENTO (2025-2031)');
      
      const chartH = 35;
      const barW = 16;
      const gap = 3;
      const startX = M + 5;
      const maxVal = projFinal.otimista;
      
      projecoes.forEach((p, i) => {
        const x = startX + i * (barW + gap);
        const h1 = (p.otimista / maxVal) * chartH;
        const h2 = (p.base / maxVal) * chartH;
        const h3 = (p.conservador / maxVal) * chartH;
        
        pdf.setFillColor(...G);
        pdf.rect(x, y + chartH - h1, barW / 3, h1, 'F');
        pdf.setFillColor(...A);
        pdf.rect(x + barW / 3, y + chartH - h2, barW / 3, h2, 'F');
        pdf.setFillColor(...hex2rgb('#f59e0b'));
        pdf.rect(x + 2 * barW / 3, y + chartH - h3, barW / 3, h3, 'F');
        
        pdf.setTextColor(...GRAY);
        pdf.setFontSize(5);
        pdf.text(String(p.ano), x + barW / 2, y + chartH + 4, { align: 'center' });
      });
      y += chartH + 8;

      // Legenda
      const legendas = [['Otimista', G], ['Base', A], ['Conservador', hex2rgb('#f59e0b')]];
      legendas.forEach((l, i) => {
        pdf.setFillColor(...l[1]);
        pdf.rect(M + i * 35, y, 5, 2.5, 'F');
        pdf.setTextColor(...GRAY);
        pdf.setFontSize(5);
        pdf.text(l[0], M + i * 35 + 6, y + 2);
      });
      y += 8;

      // Cards cenários
      const scenarioW = (W - M * 2 - 6) / 3;
      const scenarios = [
        ['OTIMISTA', fmtK(projFinal.otimista), `+${((projFinal.otimista / patrimonio - 1) * 100).toFixed(0)}%`, G],
        ['BASE', fmtK(projFinal.base), `+${((projFinal.base / patrimonio - 1) * 100).toFixed(0)}%`, A],
        ['CONSERVADOR', fmtK(projFinal.conservador), `+${((projFinal.conservador / patrimonio - 1) * 100).toFixed(0)}%`, hex2rgb('#f59e0b')]
      ];
      
      scenarios.forEach((s, i) => {
        const x = M + i * (scenarioW + 3);
        pdf.setFillColor(...s[3]);
        pdf.roundedRect(x, y, scenarioW, 16, 1.5, 1.5, 'F');
        pdf.setTextColor(...WHITE);
        pdf.setFontSize(5);
        pdf.text(s[0], x + 2, y + 4);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.text(s[1], x + 2, y + 10);
        pdf.setFontSize(7);
        pdf.text(s[2], x + scenarioW - 4, y + 10, { align: 'right' });
      });
      y += 22;

      // === PÁGINA 4 ===
      newPage();
      
      section('ANÁLISE TRIBUTÁRIA');
      pdf.setFillColor(209, 250, 229);
      pdf.roundedRect(M, y, W - M * 2, 16, 1.5, 1.5, 'F');
      pdf.setTextColor(22, 101, 52);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${percIsento}% do patrimônio em ativos isentos de IR`, M + 5, y + 6);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Valor isento: ${fmtK(isentos)} | Economia estimada: ~${fmtK(isentos * 0.15)}/ano`, M + 5, y + 12);
      y += 22;

      section('RECOMENDAÇÕES');
      const recomendacoes = [
        'Manter diversificação entre classes para reduzir volatilidade',
        'Priorizar títulos isentos (CRI, CRA, LCI, LCA, FIIs) para otimização tributária',
        'Revisar alocação trimestralmente ou em eventos significativos',
        'Manter reserva de emergência equivalente a 6-12 meses de despesas'
      ];
      recomendacoes.forEach((r, i) => {
        pdf.setTextColor(...P);
        pdf.setFontSize(6);
        pdf.text(`${i + 1}. ${r}`, M, y);
        y += 5;
      });
      y += 8;

      // Disclaimer
      checkY(22);
      pdf.setFillColor(254, 243, 199);
      pdf.roundedRect(M, y, W - M * 2, 18, 1.5, 1.5, 'F');
      pdf.setDrawColor(...S);
      pdf.line(M, y, M, y + 18);
      pdf.setTextColor(146, 64, 14);
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DISCLAIMER', M + 3, y + 5);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(5);
      const disclaimerLines = pdf.splitTextToSize(disclaimer, W - M * 2 - 6);
      pdf.text(disclaimerLines, M + 3, y + 9);

      // Adicionar footers
      const totalPages = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        drawFooter(i, totalPages);
      }

      // Salvar
      const fileName = `DAMA-${client.nome || 'Relatorio'}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      showMsg('PDF gerado com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      showMsg('Erro ao gerar PDF: ' + error.message);
    }
    setGenerating(false);
  };

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10" style={{ background: `linear-gradient(90deg, ${palette.primary}, ${palette.primary}ee)` }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="h-9 object-contain" />
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: palette.secondary }}>
                  <span className="text-white font-bold text-lg">D</span>
                </div>
                <div>
                  <span className="text-white font-bold">DAMA</span>
                  <p className="text-[9px] tracking-widest" style={{ color: palette.secondary }}>PRIVATE BANKING</p>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={() => logoRef.current?.click()} className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-white text-xs transition">
              {logoPreview ? '✓ Logo' : '📷 Logo'}
            </button>
            <button onClick={() => setShowPalette(!showPalette)} className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded text-white text-xs transition">
              🎨 Cores
            </button>
            <input ref={logoRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </div>
        </div>
        
        {showPalette && (
          <div className="max-w-6xl mx-auto px-4 pb-3">
            <div className="bg-white/10 rounded p-3 flex flex-wrap gap-3">
              {Object.entries(palette).map(([key, value]) => (
                <label key={key} className="flex items-center gap-2">
                  <span className="text-white text-xs capitalize">{key}</span>
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => setPalette(prev => ({ ...prev, [key]: e.target.value }))}
                    className="w-8 h-6 rounded cursor-pointer border-0"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 py-5">
        {/* Tabs */}
        <div className="flex gap-1 mb-4 overflow-x-auto pb-2">
          {[
            ['cliente', '👤 Cliente'],
            ['carteira', '💼 Renda Fixa'],
            ['acoes', '📈 Ações'],
            ['fiis', '🏢 FIIs'],
            ['fundos', '🏦 Fundos'],
            ['cenario', '🌍 Cenário']
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded text-xs font-medium whitespace-nowrap transition ${
                tab === id ? 'text-white shadow' : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700'
              }`}
              style={tab === id ? { background: palette.secondary } : {}}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Mensagens */}
        {msg.text && (
          <div className={`mb-4 p-3 rounded text-sm flex justify-between items-center ${
            msg.type === 'success'
              ? 'bg-emerald-900/40 text-emerald-400 border border-emerald-800'
              : 'bg-red-900/40 text-red-400 border border-red-800'
          }`}>
            <span>{msg.text}</span>
            <button onClick={() => setMsg({ text: '', type: '' })} className="opacity-70 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Tab Cliente */}
        {tab === 'cliente' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5">
            <h2 className="text-white font-semibold mb-4">👤 Dados do Cliente</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-400 text-xs mb-1">Nome</label>
                <input
                  type="text"
                  value={client.nome}
                  onChange={(e) => updateClient('nome', e.target.value)}
                  placeholder="João da Silva"
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Idade</label>
                <input
                  type="number"
                  value={client.idade}
                  onChange={(e) => updateClient('idade', e.target.value)}
                  placeholder="45"
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Estado Civil</label>
                <select
                  value={client.estadoCivil}
                  onChange={(e) => updateClient('estadoCivil', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                >
                  {['Solteiro', 'Casado', 'Divorciado', 'Viúvo', 'União Estável'].map(o => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Perfil de Risco</label>
                <select
                  value={client.perfilRisco}
                  onChange={(e) => updateClient('perfilRisco', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                >
                  {['Conservador', 'Moderado', 'Arrojado', 'Agressivo'].map(o => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Horizonte</label>
                <select
                  value={client.horizonte}
                  onChange={(e) => updateClient('horizonte', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
                >
                  {['Curto Prazo (até 2 anos)', 'Médio Prazo (2-5 anos)', 'Longo Prazo (5+ anos)'].map(o => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Tab Renda Fixa */}
        {tab === 'carteira' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
            <div className="bg-slate-800/60 px-4 py-3 flex justify-between items-center border-b border-slate-700">
              <span className="text-white font-semibold text-sm">💼 Renda Fixa Privada</span>
              <button onClick={addRowRF} className="text-xs hover:underline" style={{ color: palette.secondary }}>+ Adicionar</button>
            </div>
            <div className="divide-y divide-slate-800">
              {portfolio.map((item) => (
                <div key={item.id} className="p-3 grid grid-cols-2 md:grid-cols-7 gap-2 items-center">
                  <input
                    type="text"
                    value={item.produto}
                    onChange={(e) => updateRowRF(item.id, 'produto', e.target.value.toUpperCase())}
                    placeholder="CRA VALE 2030"
                    className="col-span-2 md:col-span-2 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-sm"
                  />
                  <input
                    type="text"
                    value={item.taxa}
                    onChange={(e) => updateRowRF(item.id, 'taxa', e.target.value)}
                    placeholder="CDI + 2%"
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-sm"
                  />
                  <select
                    value={item.juros}
                    onChange={(e) => updateRowRF(item.id, 'juros', e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-sm"
                  >
                    {['Mensal', 'Semestral', 'Anual', 'Bullet'].map(o => <option key={o}>{o}</option>)}
                  </select>
                  <select
                    value={item.tributacao}
                    onChange={(e) => updateRowRF(item.id, 'tributacao', e.target.value)}
                    className={`border rounded px-2 py-1.5 text-sm font-medium ${
                      item.tributacao === 'ISENTO'
                        ? 'bg-emerald-900/40 border-emerald-700 text-emerald-400'
                        : 'bg-amber-900/40 border-amber-700 text-amber-400'
                    }`}
                  >
                    {['ISENTO', 'REGRESSIVA'].map(o => <option key={o}>{o}</option>)}
                  </select>
                  <input
                    type="text"
                    value={item.valor}
                    onChange={(e) => updateRowRF(item.id, 'valor', e.target.value)}
                    placeholder="100.000"
                    className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-sm text-right"
                  />
                  <button
                    onClick={() => removeRowRF(item.id)}
                    disabled={portfolio.length === 1}
                    className="text-slate-500 hover:text-red-400 disabled:opacity-30 justify-self-center"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 bg-slate-800/40 flex justify-end items-center gap-2 border-t border-slate-700">
              <span className="text-slate-400 text-sm">Total:</span>
              <span className="text-lg font-bold text-emerald-400">{fmt(totalRF)}</span>
            </div>
          </div>
        )}

        {/* Tab Ações */}
        {tab === 'acoes' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5">
            <h2 className="text-white font-semibold mb-1">📈 Ações</h2>
            <p className="text-slate-500 text-xs mb-3">
              Disponíveis: {Object.keys(ACOES).slice(0, 15).join(', ')}...
            </p>
            
            <div className="flex gap-2 mb-4 flex-wrap">
              <input
                type="text"
                value={tickerInput}
                onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && adicionarAcao()}
                placeholder="Ex: PETR4"
                className="flex-1 min-w-[120px] bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
              />
              <input
                type="number"
                value={qtdAcaoInput}
                onChange={(e) => setQtdAcaoInput(e.target.value)}
                placeholder="Qtd"
                className="w-24 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm text-center"
              />
              <button
                onClick={adicionarAcao}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-medium transition"
              >
                Adicionar
              </button>
            </div>

            {acoes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-xs border-b border-slate-700">
                      <th className="text-left py-2">Ticker</th>
                      <th className="text-left py-2">Empresa</th>
                      <th className="text-left py-2">Setor</th>
                      <th className="text-right py-2">Qtd</th>
                      <th className="text-right py-2">Preço</th>
                      <th className="text-right py-2">Var.</th>
                      <th className="text-right py-2">Total</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {acoes.map((a) => (
                      <tr key={a.ticker} className="border-b border-slate-800/60">
                        <td className="py-2 font-bold text-white">{a.ticker}</td>
                        <td className="py-2 text-slate-300">{a.nome}</td>
                        <td className="py-2 text-slate-500 text-xs">{a.setor}</td>
                        <td className="py-2 text-right text-white">{a.quantidade}</td>
                        <td className="py-2 text-right text-white">{fmt(a.preco)}</td>
                        <td className={`py-2 text-right ${a.var >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {pct(a.var)}
                        </td>
                        <td className="py-2 text-right font-medium text-white">{fmt(a.valorTotal)}</td>
                        <td className="py-2">
                          <button onClick={() => removerAcao(a.ticker)} className="text-slate-500 hover:text-red-400">✕</button>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-800/40">
                      <td colSpan="6" className="py-2 text-right font-bold text-white">TOTAL</td>
                      <td className="py-2 text-right font-bold text-emerald-400">{fmt(totalAcoes)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-8 text-slate-500 text-sm">Nenhuma ação adicionada</p>
            )}
          </div>
        )}

        {/* Tab FIIs */}
        {tab === 'fiis' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5">
            <h2 className="text-white font-semibold mb-1">🏢 Fundos Imobiliários</h2>
            <p className="text-slate-500 text-xs mb-3">
              Disponíveis: {Object.keys(FIIS).slice(0, 15).join(', ')}...
            </p>
            
            <div className="flex gap-2 mb-4 flex-wrap">
              <input
                type="text"
                value={fiiInput}
                onChange={(e) => setFiiInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && adicionarFII()}
                placeholder="Ex: HGLG11"
                className="flex-1 min-w-[120px] bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
              />
              <input
                type="number"
                value={qtdFiiInput}
                onChange={(e) => setQtdFiiInput(e.target.value)}
                placeholder="Qtd"
                className="w-24 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm text-center"
              />
              <button
                onClick={adicionarFII}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded text-sm font-medium transition"
              >
                Adicionar
              </button>
            </div>

            {fiis.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-xs border-b border-slate-700">
                      <th className="text-left py-2">Ticker</th>
                      <th className="text-left py-2">Nome</th>
                      <th className="text-left py-2">Segmento</th>
                      <th className="text-right py-2">Qtd</th>
                      <th className="text-right py-2">Preço</th>
                      <th className="text-right py-2">DY</th>
                      <th className="text-right py-2">Total</th>
                      <th className="w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {fiis.map((f) => (
                      <tr key={f.ticker} className="border-b border-slate-800/60">
                        <td className="py-2 font-bold text-white">{f.ticker}</td>
                        <td className="py-2 text-slate-300">{f.nome}</td>
                        <td className="py-2 text-slate-500 text-xs">{f.segmento}</td>
                        <td className="py-2 text-right text-white">{f.quantidade}</td>
                        <td className="py-2 text-right text-white">{fmt(f.preco)}</td>
                        <td className="py-2 text-right text-emerald-400">{f.dy.toFixed(1)}%</td>
                        <td className="py-2 text-right font-medium text-white">{fmt(f.valorTotal)}</td>
                        <td className="py-2">
                          <button onClick={() => removerFII(f.ticker)} className="text-slate-500 hover:text-red-400">✕</button>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-800/40">
                      <td colSpan="6" className="py-2 text-right font-bold text-white">TOTAL</td>
                      <td className="py-2 text-right font-bold text-emerald-400">{fmt(totalFIIs)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-8 text-slate-500 text-sm">Nenhum FII adicionado</p>
            )}
          </div>
        )}

        {/* Tab Fundos */}
        {tab === 'fundos' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5">
            <h2 className="text-white font-semibold mb-1">🏦 Fundos de Investimento</h2>
            <p className="text-slate-500 text-xs mb-3">
              CNPJs: 97929213000134 (Alaska), 11314664000130 (SPX), 73232530000139 (Verde)...
            </p>
            
            <div className="flex gap-2 mb-4 flex-wrap">
              <input
                type="text"
                value={cnpjInput}
                onChange={(e) => setCnpjInput(e.target.value)}
                placeholder="CNPJ (só números)"
                className="flex-1 min-w-[180px] bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
              />
              <input
                type="text"
                value={valorFundoInput}
                onChange={(e) => setValorFundoInput(e.target.value)}
                placeholder="Valor"
                className="w-28 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm"
              />
              <button
                onClick={adicionarFundo}
                className="px-5 py-2 text-white rounded text-sm font-medium transition hover:brightness-110"
                style={{ background: palette.secondary }}
              >
                Buscar
              </button>
            </div>

            {fundos.length > 0 ? (
              <div className="space-y-3">
                {fundos.map((f) => (
                  <div key={f.cnpj} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-white">{f.nome}</p>
                        <p className="text-slate-500 text-xs mt-1">
                          CNPJ: {f.cnpj} | {f.classe} | {f.gestor}
                        </p>
                      </div>
                      <button onClick={() => removerFundo(f.cnpj)} className="text-slate-500 hover:text-red-400">✕</button>
                    </div>
                    <div className="grid grid-cols-4 gap-3 mt-3 text-xs">
                      <div>
                        <span className="text-slate-400">Mês:</span>
                        <span className="text-emerald-400 ml-1">{pct(f.rentMes)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Ano:</span>
                        <span className="text-emerald-400 ml-1">{pct(f.rentAno)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">12M:</span>
                        <span className="text-emerald-400 ml-1">{pct(f.rent12m)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Valor:</span>
                        <span className="font-bold text-white ml-1">{fmt(f.valorInvestido)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end pt-3 border-t border-slate-700">
                  <span className="text-slate-400 text-sm mr-2">Total:</span>
                  <span className="text-lg font-bold text-emerald-400">{fmt(totalFundos)}</span>
                </div>
              </div>
            ) : (
              <p className="text-center py-8 text-slate-500 text-sm">Nenhum fundo adicionado</p>
            )}
          </div>
        )}

        {/* Tab Cenário */}
        {tab === 'cenario' && (
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5">
            <h2 className="text-white font-semibold mb-4">🌍 Cenário Macroeconômico</h2>
            <p className="text-slate-500 text-xs mb-4">Fonte: Banco Central do Brasil - Boletim Focus</p>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {[
                ['SELIC', `${focus.Selic || 15}%`, 'Proj. 2025', 'text-blue-400'],
                ['IPCA', `${focus.IPCA || 4.4}%`, 'Proj. 2025', 'text-amber-400'],
                ['PIB', `${focus['PIB Total'] || 2.0}%`, 'Proj. 2025', 'text-emerald-400'],
                ['Câmbio', `R$ ${focus['Câmbio'] || 5.8}`, 'USD/BRL', 'text-purple-400'],
                ['CDI', `${cdi.toFixed(2)}%`, 'Atual', 'text-cyan-400']
              ].map(([label, value, subtitle, colorClass]) => (
                <div key={label} className="bg-slate-800/60 rounded-lg p-3">
                  <p className="text-slate-400 text-xs">{label}</p>
                  <p className={`text-xl font-bold ${colorClass}`}>{value}</p>
                  <p className="text-slate-500 text-[10px]">{subtitle}</p>
                </div>
              ))}
            </div>
            
            <div className="bg-amber-900/30 rounded-lg p-4 border border-amber-800/50">
              <h3 className="text-amber-400 font-semibold text-sm mb-2">⚠️ Disclaimer</h3>
              <p className="text-amber-200/80 text-xs">{disclaimer}</p>
            </div>
          </div>
        )}

        {/* Botão Gerar PDF */}
        <div className="flex justify-center mt-6">
          <button
            onClick={gerarPDF}
            disabled={!isValid || generating}
            className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold text-white transition ${
              isValid && !generating ? 'hover:scale-105 shadow-lg' : 'opacity-50 cursor-not-allowed'
            }`}
            style={{ background: isValid && !generating ? palette.danger : '#475569' }}
          >
            {generating ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Gerando...
              </>
            ) : (
              <>📄 Gerar Relatório PDF</>
            )}
          </button>
        </div>
        {!isValid && (
          <p className="text-center text-slate-500 text-xs mt-2">Adicione ativos para gerar o relatório</p>
        )}

        {/* Footer */}
        <footer className="mt-8 text-center border-t border-slate-800 pt-4">
          <p className="text-slate-600 text-[10px]">DAMA Portfolio Generator © 2025 | Dados: BCB Focus, B3</p>
        </footer>
      </main>
    </div>
  );
}
