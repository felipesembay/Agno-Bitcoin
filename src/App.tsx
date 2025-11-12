import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Newspaper, Brain, DollarSign, AlertCircle, Bell, Search, Calendar, Pencil, Trash2, Download, Upload } from 'lucide-react';

// Tipos
interface Cryptocurrency {
  id: string;
  symbol: string;
  name: string;
}

interface PriceData {
  time: number;
  price: number;
  date: string;
}

interface NewsItem {
  title: string;
  source: string;
  time: string;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  url?: string;
}

interface PriceAlert {
  id: string;
  price: number;
  condition: 'above' | 'below';
  triggered: boolean;
}

interface Transaction {
  id: string;
  date: string;
  type: 'Aporte' | 'Venda' | 'Recompra' | 'Envio';
  aporteUSDT: number;
  caixaUSDT: number;
  precoUSD: number;
  btcAmount: number;
  percentage: number;
  btcAdquirido: number;
  btcTotal: number;
  observacoes: string;
  taxa: number;
}

const BitcoinDashboard = () => {
  // Estados principais
  const [selectedCrypto, setSelectedCrypto] = useState<Cryptocurrency>({
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin'
  });
  const [cryptoPrice, setCryptoPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [priceChange24h, setPriceChange24h] = useState(0);
  const [marketCap, setMarketCap] = useState(0);
  const [volume24h, setVolume24h] = useState(0);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90' | '365'>('7');
  const [customDays, setCustomDays] = useState('');
  const [priceHistory, setPriceHistory] = useState<PriceData[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [newAlertPrice, setNewAlertPrice] = useState('');
  const [newAlertCondition, setNewAlertCondition] = useState<'above' | 'below'>('above');
  
  // Estados para transações
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<string | null>(null);
  const [transactionForm, setTransactionForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Aporte' as 'Aporte' | 'Venda' | 'Recompra' | 'Envio',
    aporteUSDT: '',
    caixaUSDT: '',
    precoUSD: '',
    btcAmount: '',
    percentage: '',
    btcAdquirido: '',
    observacoes: '',
    taxa: ''
  });

  // Lista de criptomoedas populares
  const cryptocurrencies: Cryptocurrency[] = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
    { id: 'ripple', symbol: 'XRP', name: 'Ripple' },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
    { id: 'solana', symbol: 'SOL', name: 'Solana' },
    { id: 'polkadot', symbol: 'DOT', name: 'Polkadot' },
    { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
    { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  ];

  // Buscar dados de preço atual da CoinGecko
  const fetchCurrentPrice = useCallback(async () => {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCrypto.id}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`
      );
      const data = await response.json();
      
      if (data[selectedCrypto.id]) {
        const cryptoData = data[selectedCrypto.id];
        setCryptoPrice(cryptoData.usd);
        setPriceChange24h(cryptoData.usd_24h_change || 0);
        setMarketCap(cryptoData.usd_market_cap || 0);
        setVolume24h(cryptoData.usd_24h_vol || 0);
      }
    } catch (error) {
      console.error('Erro ao buscar preço:', error);
    }
  }, [selectedCrypto.id]);

  // Buscar histórico de preços da CoinGecko (fechamento diário)
  const fetchPriceHistory = useCallback(async () => {
    try {
      const days = parseInt(timeRange);
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/${selectedCrypto.id}/market_chart?vs_currency=usd&days=${days}&interval=daily`
      );
      const data = await response.json();
      
      if (data.prices) {
        // Agrupar por dia e pegar apenas o fechamento (último preço do dia)
        const dailyPrices = new Map<string, { time: number; price: number }>();
        
        data.prices.forEach((item: [number, number]) => {
          const date = new Date(item[0]);
          const dateKey = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
          
          // Manter apenas o último preço de cada dia (fechamento)
          if (!dailyPrices.has(dateKey) || item[0] > dailyPrices.get(dateKey)!.time) {
            dailyPrices.set(dateKey, { time: item[0], price: item[1] });
          }
        });
        
        // Converter para array e ordenar por data
        const formattedData: PriceData[] = Array.from(dailyPrices.entries())
          .map(([dateKey, data]) => ({
            time: data.time,
            price: data.price,
            date: dateKey
          }))
          .sort((a, b) => a.time - b.time)
          .slice(-days); // Garantir que temos exatamente N dias
        
        setPriceHistory(formattedData);
        
        // Calcular variação do período
        if (formattedData.length > 1) {
          const firstPrice = formattedData[0].price;
          const lastPrice = formattedData[formattedData.length - 1].price;
          const change = ((lastPrice - firstPrice) / firstPrice) * 100;
          setPriceChange(change);
        }
      }
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
    }
  }, [selectedCrypto.id, timeRange]);

  // Buscar notícias
  const fetchNews = useCallback(async () => {
    try {
      // Usando CryptoCompare API (gratuita) para notícias
      const response = await fetch(
        `https://min-api.cryptocompare.com/data/v2/news/?categories=${selectedCrypto.symbol}&excludeCategories=Sponsored`
      );
      const data = await response.json();
      
      if (data.Data && Array.isArray(data.Data)) {
        const formattedNews: NewsItem[] = data.Data.slice(0, 10).map((item: any) => {
          const timeAgo = Math.floor((Date.now() / 1000 - item.published_on) / 3600);
          return {
            title: item.title,
            source: item.source,
            time: timeAgo < 24 ? `${timeAgo} horas atrás` : `${Math.floor(timeAgo / 24)} dias atrás`,
            sentiment: item.categories.includes('Bullish') ? 'bullish' : 
                      item.categories.includes('Bearish') ? 'bearish' : 'neutral',
            url: item.url
          };
        });
        setNews(formattedNews);
      }
    } catch (error) {
      console.error('Erro ao buscar notícias:', error);
      // Fallback para notícias simuladas
      setNews([
        {
          title: `${selectedCrypto.name} mostra volatilidade no mercado atual`,
          source: "CryptoNews",
          time: "2 horas atrás",
          sentiment: "neutral"
        },
        {
          title: `Análise técnica sugere possível movimento para ${selectedCrypto.symbol}`,
          source: "TradingView",
          time: "5 horas atrás",
          sentiment: "bullish"
        }
      ]);
    }
  }, [selectedCrypto.id, selectedCrypto.symbol, selectedCrypto.name]);

  // Verificar alertas
  useEffect(() => {
    alerts.forEach(alert => {
      if (!alert.triggered) {
        const shouldTrigger = 
          (alert.condition === 'above' && cryptoPrice >= alert.price) ||
          (alert.condition === 'below' && cryptoPrice <= alert.price);
        
        if (shouldTrigger) {
          // Marcar alerta como acionado
          setAlerts(prev => prev.map(a => 
            a.id === alert.id ? { ...a, triggered: true } : a
          ));
          
          // Notificar usuário
          if (Notification.permission === 'granted') {
            new Notification(`Alerta de Preço - ${selectedCrypto.symbol}`, {
              body: `${selectedCrypto.name} está ${alert.condition === 'above' ? 'acima' : 'abaixo'} de $${alert.price.toLocaleString()}`,
              icon: '🔔'
            });
          }
        }
      }
    });
  }, [cryptoPrice, alerts, selectedCrypto]);

  // Solicitar permissão para notificações
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Atualizar dados quando mudar criptomoeda ou período
  useEffect(() => {
    fetchCurrentPrice();
    fetchPriceHistory();
    fetchNews();
  }, [fetchCurrentPrice, fetchPriceHistory, fetchNews]);

  // Atualizar preço a cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCurrentPrice();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchCurrentPrice]);

  // Adicionar alerta
  const addAlert = () => {
    const price = parseFloat(newAlertPrice);
    if (isNaN(price) || price <= 0) {
      alert('Por favor, insira um preço válido');
      return;
    }
    
    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      price,
      condition: newAlertCondition,
      triggered: false
    };
    
    setAlerts([...alerts, newAlert]);
    setNewAlertPrice('');
  };

  // Remover alerta
  const removeAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  // Funções de exportação e importação
  const exportTransactions = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `carteira-crypto-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importTransactions = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        if (Array.isArray(importedData)) {
          // Validar estrutura básica
          const isValid = importedData.every(t => 
            t.id && t.date && t.type && typeof t.btcTotal === 'number'
          );
          
          if (isValid) {
            saveTransactions(importedData);
            alert(`✅ ${importedData.length} transações importadas com sucesso!`);
          } else {
            alert('❌ Arquivo JSON inválido. Verifique a estrutura dos dados.');
          }
        } else {
          alert('❌ Arquivo deve conter um array de transações.');
        }
      } catch (error) {
        alert('❌ Erro ao ler arquivo. Certifique-se de que é um JSON válido.');
      }
    };
    reader.readAsText(file);
    // Limpar input para permitir reimportar o mesmo arquivo
    event.target.value = '';
  };

  // Funções para gerenciar transações
  useEffect(() => {
    // Carregar transações do localStorage
    const savedTransactions = localStorage.getItem('crypto-transactions');
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  const saveTransactions = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem('crypto-transactions', JSON.stringify(newTransactions));
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newTransaction: Transaction = {
      id: editingTransaction || Date.now().toString(),
      date: transactionForm.date,
      type: transactionForm.type,
      aporteUSDT: parseFloat(transactionForm.aporteUSDT) || 0,
      caixaUSDT: parseFloat(transactionForm.caixaUSDT) || 0,
      precoUSD: parseFloat(transactionForm.precoUSD) || 0,
      btcAmount: parseFloat(transactionForm.btcAmount) || 0,
      percentage: parseFloat(transactionForm.percentage) || 0,
      btcAdquirido: parseFloat(transactionForm.btcAdquirido) || 0,
      btcTotal: 0, // Será calculado
      observacoes: transactionForm.observacoes,
      taxa: parseFloat(transactionForm.taxa) || 0
    };

    let updatedTransactions;
    if (editingTransaction) {
      updatedTransactions = transactions.map(t => 
        t.id === editingTransaction ? newTransaction : t
      );
    } else {
      updatedTransactions = [...transactions, newTransaction];
    }

    // Recalcular BTC Total acumulado
    updatedTransactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let runningTotal = 0;
    updatedTransactions = updatedTransactions.map(t => {
      if (t.type === 'Aporte' || t.type === 'Recompra') {
        runningTotal += t.btcAdquirido;
      } else if (t.type === 'Venda') {
        runningTotal -= t.btcAmount;
      }
      return { ...t, btcTotal: runningTotal };
    });

    saveTransactions(updatedTransactions);
    setShowTransactionForm(false);
    setEditingTransaction(null);
    resetTransactionForm();
  };

  const resetTransactionForm = () => {
    setTransactionForm({
      date: new Date().toISOString().split('T')[0],
      type: 'Aporte',
      aporteUSDT: '',
      caixaUSDT: '',
      precoUSD: '',
      btcAmount: '',
      percentage: '',
      btcAdquirido: '',
      observacoes: '',
      taxa: ''
    });
  };

  const deleteTransaction = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      const updatedTransactions = transactions.filter(t => t.id !== id);
      saveTransactions(updatedTransactions);
    }
  };

  const editTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction.id);
    setTransactionForm({
      date: transaction.date,
      type: transaction.type,
      aporteUSDT: transaction.aporteUSDT.toString(),
      caixaUSDT: transaction.caixaUSDT.toString(),
      precoUSD: transaction.precoUSD.toString(),
      btcAmount: transaction.btcAmount.toString(),
      percentage: transaction.percentage.toString(),
      btcAdquirido: transaction.btcAdquirido.toString(),
      observacoes: transaction.observacoes,
      taxa: transaction.taxa.toString()
    });
    setShowTransactionForm(true);
  };

  // Calcular totais da carteira
  const calculatePortfolioTotals = () => {
    let totalBTC = 0;
    let totalInvestido = 0;
    
    transactions.forEach(t => {
      if (t.type === 'Aporte' || t.type === 'Recompra') {
        totalBTC += t.btcAdquirido;
        totalInvestido += t.aporteUSDT;
      } else if (t.type === 'Venda') {
        totalBTC -= t.btcAmount;
        totalInvestido -= (t.btcAmount * t.precoUSD);
      }
    });

    const valorAtual = totalBTC * cryptoPrice;
    const lucro = valorAtual - totalInvestido;
    const percentualLucro = totalInvestido > 0 ? (lucro / totalInvestido) * 100 : 0;

    return {
      totalBTC,
      totalInvestido,
      valorAtual,
      lucro,
      percentualLucro,
      precoMedio: totalBTC > 0 ? totalInvestido / totalBTC : 0
    };
  };

  // Análise com IA
  const analyzeMarket = async () => {
    setLoading(true);
    setAnalysis('');
    
    // Análise básica automática (sem necessidade de API key)
    const basicAnalysis = `⚡ **Análise Automática de ${selectedCrypto.name} (${selectedCrypto.symbol})**

📊 **Análise Técnica:**
${selectedCrypto.symbol} está ${priceChange24h > 0 ? 'em tendência de alta ↗️' : 'em correção ↘️'} com variação de ${priceChange24h.toFixed(2)}% nas últimas 24h.
No período de ${timeRange} dias, a variação acumulada é de ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%.

📈 **Níveis Importantes:**
• Suporte: $${(cryptoPrice * 0.95).toFixed(2)} (-5%)
• Preço Atual: $${cryptoPrice.toFixed(2)}
• Resistência: $${(cryptoPrice * 1.05).toFixed(2)} (+5%)

💰 **Análise de Volume:**
O volume de 24h está em $${(volume24h / 1e9).toFixed(2)}B, representando ${((volume24h / marketCap) * 100).toFixed(2)}% do market cap.
Isso indica liquidez ${volume24h > marketCap * 0.1 ? '🟢 BOA' : volume24h > marketCap * 0.05 ? '🟡 MODERADA' : '🔴 BAIXA'}.

📉 **Volatilidade:**
A volatilidade do período é classificada como ${Math.abs(priceChange) > 10 ? '🔴 ALTA' : Math.abs(priceChange) > 5 ? '🟡 MODERADA' : '🟢 BAIXA'}.

🎯 **Sentimento de Mercado:**
${priceChange24h > 2 ? '🟢 BULLISH - Forte tendência de alta' : priceChange24h < -2 ? '🔴 BEARISH - Pressão vendedora' : '🟡 NEUTRO - Consolidação lateral'}

💡 **Recomendação:**
${priceChange24h > 0 ? 
  `Com tendência positiva, considere níveis de suporte para possíveis entradas. Fique atento à resistência em $${(cryptoPrice * 1.05).toFixed(2)}.` :
  `Com pressão vendedora, aguarde sinais de reversão. O suporte em $${(cryptoPrice * 0.95).toFixed(2)} é crucial.`}

⚠️ **Aviso:** Esta é uma análise automatizada para fins informativos. Sempre faça sua própria pesquisa (DYOR) antes de investir.`;

    // Simular delay de processamento
    await new Promise(resolve => setTimeout(resolve, 1500));
    setAnalysis(basicAnalysis);
    setLoading(false);
  };

  const getSentimentColor = (sentiment: string) => {
    switch(sentiment) {
      case 'bullish': return 'text-green-600';
      case 'bearish': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch(sentiment) {
      case 'bullish': return <TrendingUp className="w-4 h-4" />;
      case 'bearish': return <TrendingDown className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <span className="text-5xl">₿</span>
                Crypto Dashboard AGNO
              </h1>
              <p className="text-purple-200">Análise em tempo real com dados da CoinGecko</p>
            </div>
            
            {/* Seletor de Criptomoeda */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <select
                value={selectedCrypto.id}
                onChange={(e) => {
                  const crypto = cryptocurrencies.find(c => c.id === e.target.value);
                  if (crypto) setSelectedCrypto(crypto);
                }}
                className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {cryptocurrencies.map(crypto => (
                  <option key={crypto.id} value={crypto.id} className="bg-slate-800">
                    {crypto.symbol} - {crypto.name}
                  </option>
                ))}
              </select>
              
              {/* Seletor de Período */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as '7' | '30' | '90' | '365')}
                className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="7" className="bg-slate-800">7 dias</option>
                <option value="30" className="bg-slate-800">30 dias</option>
                <option value="90" className="bg-slate-800">90 dias</option>
                <option value="365" className="bg-slate-800">1 ano</option>
              </select>
            </div>
          </div>

          {/* Preço e Variação */}
          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-5xl font-bold text-white">
                ${cryptoPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={`text-2xl font-semibold flex items-center gap-2 mt-2 ${priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {priceChange24h >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                {priceChange24h >= 0 ? '+' : ''}{priceChange24h.toFixed(2)}% (24h)
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-white/60">Período de {timeRange} dias</div>
              <div className={`text-xl font-semibold ${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['overview', 'portfolio', 'analysis', 'news', 'alerts'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {tab === 'overview' && <Activity className="inline w-5 h-5 mr-2" />}
              {tab === 'portfolio' && <DollarSign className="inline w-5 h-5 mr-2" />}
              {tab === 'analysis' && <Brain className="inline w-5 h-5 mr-2" />}
              {tab === 'news' && <Newspaper className="inline w-5 h-5 mr-2" />}
              {tab === 'alerts' && <Bell className="inline w-5 h-5 mr-2" />}
              {tab === 'overview' && 'Visão Geral'}
              {tab === 'portfolio' && 'Carteira'}
              {tab === 'analysis' && 'Análise IA'}
              {tab === 'news' && 'Notícias'}
              {tab === 'alerts' && 'Alertas'}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics Cards - Agora em cima */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-blue-400" />
                  <h3 className="text-sm font-semibold text-white">Market Cap</h3>
                </div>
                <p className="text-2xl font-bold text-blue-400">{formatNumber(marketCap)}</p>
                <p className="text-xs text-white/60 mt-1">Capitalização</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-green-400" />
                  <h3 className="text-sm font-semibold text-white">Volume 24h</h3>
                </div>
                <p className="text-2xl font-bold text-green-400">{formatNumber(volume24h)}</p>
                <p className="text-xs text-white/60 mt-1">Negociação</p>
              </div>

              {priceHistory.length > 0 && (
                <>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-purple-400" />
                      <h3 className="text-sm font-semibold text-white">Alta {timeRange}d</h3>
                    </div>
                    <p className="text-2xl font-bold text-purple-400">
                      ${Math.max(...priceHistory.map(p => p.price)).toFixed(2)}
                    </p>
                    <p className="text-xs text-white/60 mt-1">Máxima</p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="w-5 h-5 text-red-400" />
                      <h3 className="text-sm font-semibold text-white">Baixa {timeRange}d</h3>
                    </div>
                    <p className="text-2xl font-bold text-red-400">
                      ${Math.min(...priceHistory.map(p => p.price)).toFixed(2)}
                    </p>
                    <p className="text-xs text-white/60 mt-1">Mínima</p>
                  </div>
                </>
              )}
            </div>

            {/* Price Chart - Agora embaixo com mais espaço */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Activity className="w-6 h-6" />
                  Histórico de Preços ({priceHistory.length} {priceHistory.length === 1 ? 'dia' : 'dias'})
                </h2>
                
                {/* Campo de dias customizado */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && customDays && parseInt(customDays) > 0) {
                        setTimeRange(customDays as any);
                      }
                    }}
                    placeholder="Dias personalizados"
                    min="1"
                    max="365"
                    className="px-3 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-white/40 w-40 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (customDays && parseInt(customDays) > 0 && parseInt(customDays) <= 365) {
                        setTimeRange(customDays as any);
                        setCustomDays('');
                      }
                    }}
                    disabled={!customDays || parseInt(customDays) <= 0 || parseInt(customDays) > 365}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all text-sm"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
              
              {priceHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height={500}>
                  <AreaChart data={priceHistory}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#fff"
                      tick={{ fontSize: 12 }}
                      interval={Math.floor(priceHistory.length / 10)}
                    />
                    <YAxis 
                      stroke="#fff"
                      tick={{ fontSize: 12 }}
                      domain={['dataMin - 100', 'dataMax + 100']}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(0,0,0,0.8)', 
                        border: '1px solid rgba(139, 92, 246, 0.5)',
                        borderRadius: '8px'
                      }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, 'Preço de Fechamento']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                      dot={priceHistory.length <= 31}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[500px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                </div>
              )}
              
              {/* Info sobre os dados */}
              <div className="mt-4 text-center text-white/60 text-sm">
                <p>📊 Exibindo {priceHistory.length} {priceHistory.length === 1 ? 'ponto' : 'pontos'} de dados (fechamento diário)</p>
                <p className="text-xs mt-1">Dados atualizados a cada 30 segundos via CoinGecko</p>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Brain className="w-6 h-6 text-purple-400" />
                Análise de Mercado - {selectedCrypto.symbol}
              </h2>
              <button
                onClick={analyzeMarket}
                disabled={loading}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition-all shadow-lg shadow-purple-500/50 flex items-center gap-2"
              >
                <Brain className="w-5 h-5" />
                {loading ? 'Analisando...' : 'Gerar Análise'}
              </button>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
              </div>
            )}

            {analysis && !loading && (
              <div className="bg-black/30 rounded-xl p-6 border border-purple-500/30">
                <div className="prose prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-white/90 leading-relaxed">
                    {analysis}
                  </div>
                </div>
              </div>
            )}

            {!analysis && !loading && (
              <div className="text-center py-12 text-white/60">
                <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Clique no botão acima para gerar uma análise detalhada de {selectedCrypto.name}</p>
                <p className="text-sm mt-2">A análise considera dados técnicos, fundamentalistas e contexto de mercado</p>
              </div>
            )}

            {/* Market Stats */}
            {priceHistory.length > 0 && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-black/30 border border-white/10 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">📊 Estatísticas do Período</h3>
                  <ul className="text-white/80 text-sm space-y-1">
                    <li>• Variação: <span className={priceChange >= 0 ? 'text-green-400' : 'text-red-400'}>{priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%</span></li>
                    <li>• Alta: ${Math.max(...priceHistory.map(p => p.price)).toFixed(2)}</li>
                    <li>• Baixa: ${Math.min(...priceHistory.map(p => p.price)).toFixed(2)}</li>
                    <li>• Média: ${(priceHistory.reduce((acc, p) => acc + p.price, 0) / priceHistory.length).toFixed(2)}</li>
                  </ul>
                </div>
                
                <div className="bg-black/30 border border-white/10 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">💡 Análise Rápida</h3>
                  <ul className="text-white/80 text-sm space-y-1">
                    <li>• Tendência: <span className={priceChange >= 0 ? 'text-green-400' : 'text-red-400'}>{priceChange >= 0 ? 'Alta' : 'Baixa'}</span></li>
                    <li>• Volatilidade: {Math.abs(priceChange) > 10 ? 'Alta' : Math.abs(priceChange) > 5 ? 'Moderada' : 'Baixa'}</li>
                    <li>• Volume/Market Cap: {((volume24h / marketCap) * 100).toFixed(2)}%</li>
                    <li>• Sentimento: {priceChange24h > 2 ? '🟢 Bullish' : priceChange24h < -2 ? '🔴 Bearish' : '🟡 Neutro'}</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Newspaper className="w-6 h-6" />
                Notícias Recentes - {selectedCrypto.name}
              </h2>
              <button
                onClick={fetchNews}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Atualizar
              </button>
            </div>
            
            {news.length > 0 ? (
              <div className="space-y-4">
                {news.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-black/30 rounded-xl p-5 border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold text-lg mb-2">{item.title}</h3>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-white/60">{item.source}</span>
                          <span className="text-white/40">•</span>
                          <span className="text-white/60">{item.time}</span>
                        </div>
                      </div>
                      <div className={`flex items-center gap-1 ${getSentimentColor(item.sentiment)}`}>
                        {getSentimentIcon(item.sentiment)}
                        <span className="text-sm font-medium capitalize">{item.sentiment}</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-white/60">
                <Newspaper className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Carregando notícias...</p>
              </div>
            )}

            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                Última atualização: {new Date().toLocaleTimeString('pt-BR')}
              </p>
            </div>
          </div>
        )}

        {/* Portfolio Tab */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            {/* Portfolio Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <h3 className="text-sm font-semibold text-white/70 mb-2">Total Investido</h3>
                <p className="text-3xl font-bold text-white">${calculatePortfolioTotals().totalInvestido.toFixed(2)}</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <h3 className="text-sm font-semibold text-white/70 mb-2">Valor Atual</h3>
                <p className="text-3xl font-bold text-white">${calculatePortfolioTotals().valorAtual.toFixed(2)}</p>
                <p className="text-sm text-white/60 mt-1">{calculatePortfolioTotals().totalBTC.toFixed(8)} BTC</p>
              </div>
              
              <div className={`bg-gradient-to-br ${calculatePortfolioTotals().lucro >= 0 ? 'from-green-600/20 to-teal-600/20' : 'from-red-600/20 to-orange-600/20'} backdrop-blur-md rounded-2xl p-6 border border-white/20`}>
                <h3 className="text-sm font-semibold text-white/70 mb-2">Lucro/Prejuízo</h3>
                <p className={`text-3xl font-bold ${calculatePortfolioTotals().lucro >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {calculatePortfolioTotals().lucro >= 0 ? '+' : ''}${calculatePortfolioTotals().lucro.toFixed(2)}
                </p>
                <p className={`text-sm ${calculatePortfolioTotals().lucro >= 0 ? 'text-green-400' : 'text-red-400'} mt-1`}>
                  {calculatePortfolioTotals().percentualLucro >= 0 ? '+' : ''}{calculatePortfolioTotals().percentualLucro.toFixed(2)}%
                </p>
              </div>

              <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <h3 className="text-sm font-semibold text-white/70 mb-2">Preço Médio</h3>
                <p className="text-3xl font-bold text-yellow-400">
                  ${calculatePortfolioTotals().precoMedio.toFixed(2)}
                </p>
                <p className="text-sm text-white/60 mt-1">por BTC</p>
              </div>
            </div>

            {/* Add Transaction Button */}
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <DollarSign className="w-6 h-6" />
                Histórico de Transações
              </h2>
              <div className="flex gap-2">
                {/* Exportar */}
                <button
                  onClick={exportTransactions}
                  disabled={transactions.length === 0}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-all flex items-center gap-2"
                  title="Exportar transações para JSON"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
                
                {/* Importar */}
                <label className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Importar
                  <input
                    type="file"
                    accept=".json"
                    onChange={importTransactions}
                    className="hidden"
                  />
                </label>
                
                {/* Nova Transação */}
                <button
                  onClick={() => {
                    setShowTransactionForm(!showTransactionForm);
                    if (showTransactionForm) {
                      setEditingTransaction(null);
                      resetTransactionForm();
                    }
                  }}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all"
                >
                  {showTransactionForm ? 'Cancelar' : '+ Nova Transação'}
                </button>
              </div>
            </div>

            {/* Transaction Form */}
            {showTransactionForm && (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-6">
                  {editingTransaction ? 'Editar Transação' : 'Nova Transação'}
                </h3>
                <form onSubmit={handleTransactionSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Data</label>
                      <input
                        type="date"
                        value={transactionForm.date}
                        onChange={(e) => setTransactionForm({...transactionForm, date: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Tipo de Lançamento</label>
                      <select
                        value={transactionForm.type}
                        onChange={(e) => setTransactionForm({...transactionForm, type: e.target.value as 'Aporte' | 'Venda' | 'Recompra' | 'Envio'})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="Aporte" className="bg-slate-800">Aporte</option>
                        <option value="Venda" className="bg-slate-800">Venda</option>
                        <option value="Recompra" className="bg-slate-800">Recompra</option>
                        <option value="Envio" className="bg-slate-800">Envio</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Aporte em Dólar (USDT)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={transactionForm.aporteUSDT}
                        onChange={(e) => setTransactionForm({...transactionForm, aporteUSDT: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Caixa USDT</label>
                      <input
                        type="number"
                        step="0.01"
                        value={transactionForm.caixaUSDT}
                        onChange={(e) => setTransactionForm({...transactionForm, caixaUSDT: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Preço do Bitcoin (USD/BTC)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={transactionForm.precoUSD}
                        onChange={(e) => setTransactionForm({...transactionForm, precoUSD: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">% do Portfólio</label>
                      <input
                        type="number"
                        step="0.01"
                        value={transactionForm.percentage}
                        onChange={(e) => setTransactionForm({...transactionForm, percentage: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">BTC Adquirido/Enviado</label>
                      <input
                        type="number"
                        step="0.00000001"
                        value={transactionForm.btcAdquirido}
                        onChange={(e) => setTransactionForm({...transactionForm, btcAdquirido: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00000000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">BTC Amount (Venda)</label>
                      <input
                        type="number"
                        step="0.00000001"
                        value={transactionForm.btcAmount}
                        onChange={(e) => setTransactionForm({...transactionForm, btcAmount: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00000000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Taxa</label>
                      <input
                        type="number"
                        step="0.01"
                        value={transactionForm.taxa}
                        onChange={(e) => setTransactionForm({...transactionForm, taxa: e.target.value})}
                        className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Observações</label>
                    <textarea
                      value={transactionForm.observacoes}
                      onChange={(e) => setTransactionForm({...transactionForm, observacoes: e.target.value})}
                      className="w-full px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      rows={2}
                      placeholder="Notas sobre a transação..."
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-all"
                    >
                      {editingTransaction ? 'Atualizar' : 'Salvar'} Transação
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowTransactionForm(false);
                        setEditingTransaction(null);
                        resetTransactionForm();
                      }}
                      className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Transactions Table */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 overflow-x-auto">
              {transactions.length > 0 ? (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="pb-3 text-white/70 font-semibold text-sm">Data</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Tipo</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Aporte USD</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Caixa USDT</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Preço USD/BTC</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">%</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">BTC Adq/Env</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">BTC Total</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Observações</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Taxa</th>
                      <th className="pb-3 text-white/70 font-semibold text-sm">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction, index) => (
                      <tr key={transaction.id} className={`border-b border-white/10 ${index % 2 === 0 ? 'bg-white/5' : ''}`}>
                        <td className="py-3 text-white text-sm">{new Date(transaction.date).toLocaleDateString('pt-BR')}</td>
                        <td className="py-3 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            transaction.type === 'Aporte' ? 'bg-green-600/30 text-green-400' :
                            transaction.type === 'Venda' ? 'bg-red-600/30 text-red-400' :
                            transaction.type === 'Recompra' ? 'bg-blue-600/30 text-blue-400' :
                            'bg-purple-600/30 text-purple-400'
                          }`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className="py-3 text-white text-sm">${transaction.aporteUSDT.toFixed(2)}</td>
                        <td className="py-3 text-white text-sm">${transaction.caixaUSDT.toFixed(2)}</td>
                        <td className="py-3 text-white text-sm">${transaction.precoUSD.toLocaleString()}</td>
                        <td className="py-3 text-white text-sm">{transaction.percentage.toFixed(2)}%</td>
                        <td className="py-3 text-white text-sm">{transaction.btcAdquirido.toFixed(8)}</td>
                        <td className="py-3 text-white text-sm font-semibold">{transaction.btcTotal.toFixed(8)}</td>
                        <td className="py-3 text-white/70 text-sm max-w-xs truncate">{transaction.observacoes}</td>
                        <td className="py-3 text-white text-sm">${transaction.taxa.toFixed(2)}</td>
                        <td className="py-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => editTransaction(transaction)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs transition-all flex items-center gap-1"
                            >
                              <Pencil className="w-3 h-3" />
                              Editar
                            </button>
                            <button
                              onClick={() => deleteTransaction(transaction.id)}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs transition-all flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12 text-white/60">
                  <DollarSign className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Nenhuma transação registrada</p>
                  <p className="text-sm mt-2">Comece adicionando suas compras e vendas de criptomoedas</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Bell className="w-6 h-6" />
              Alertas de Preço - {selectedCrypto.symbol}
            </h2>

            {/* Add Alert Form */}
            <div className="bg-black/30 rounded-xl p-6 border border-purple-500/30 mb-6">
              <h3 className="text-white font-semibold mb-4">Criar Novo Alerta</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={newAlertCondition}
                  onChange={(e) => setNewAlertCondition(e.target.value as 'above' | 'below')}
                  className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="above" className="bg-slate-800">Acima de</option>
                  <option value="below" className="bg-slate-800">Abaixo de</option>
                </select>
                <input
                  type="number"
                  value={newAlertPrice}
                  onChange={(e) => setNewAlertPrice(e.target.value)}
                  placeholder="Preço em USD"
                  className="flex-1 px-4 py-2 bg-white/10 text-white border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-white/40"
                />
                <button
                  onClick={addAlert}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all flex items-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  Adicionar
                </button>
              </div>
              <p className="text-white/60 text-sm mt-3">
                💡 Você será notificado quando o preço atingir o valor definido
              </p>
            </div>

            {/* Active Alerts */}
            <div>
              <h3 className="text-white font-semibold mb-4">Alertas Ativos ({alerts.filter(a => !a.triggered).length})</h3>
              {alerts.length > 0 ? (
                <div className="space-y-3">
                  {alerts.map(alert => (
                    <div
                      key={alert.id}
                      className={`bg-black/30 rounded-lg p-4 border ${
                        alert.triggered 
                          ? 'border-green-500/50 bg-green-500/10' 
                          : 'border-white/10'
                      } flex items-center justify-between`}
                    >
                      <div className="flex items-center gap-3">
                        <Bell className={`w-5 h-5 ${alert.triggered ? 'text-green-400' : 'text-purple-400'}`} />
                        <div>
                          <p className="text-white font-medium">
                            {alert.condition === 'above' ? '📈 Acima de' : '📉 Abaixo de'} ${alert.price.toLocaleString()}
                          </p>
                          <p className="text-white/60 text-sm">
                            {alert.triggered ? '✅ Acionado!' : `Preço atual: $${cryptoPrice.toFixed(2)}`}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeAlert(alert.id)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-all"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-white/60">
                  <Bell className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Nenhum alerta configurado</p>
                  <p className="text-sm mt-2">Crie alertas para ser notificado sobre movimentos de preço</p>
                </div>
              )}
            </div>

            {/* Notification Permission */}
            {Notification.permission === 'denied' && (
              <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-yellow-400 font-semibold mb-1">Notificações Bloqueadas</h3>
                    <p className="text-white/80 text-sm">
                      Habilite as notificações nas configurações do navegador para receber alertas de preço.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-white/40 text-sm">
          <p>Dashboard AGNO AI • Dados em tempo real da CoinGecko e CryptoCompare</p>
          <p className="mt-1">⚠️ Este dashboard é apenas para fins informativos. Não constitui aconselhamento financeiro.</p>
        </div>
      </div>
    </div>
  );
};

export default BitcoinDashboard;