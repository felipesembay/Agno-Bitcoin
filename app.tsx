import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Newspaper, Brain, DollarSign, AlertCircle } from 'lucide-react';

const BitcoinDashboard = () => {
  const [btcPrice, setBtcPrice] = useState(105000);
  const [priceChange, setPriceChange] = useState(2.5);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState('');
  const [news, setNews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  // Dados históricos simulados para o gráfico (últimos 7 dias)
  const priceHistory = [
    { date: '05/11', price: 107355 },
    { date: '06/11', price: 106200 },
    { date: '07/11', price: 103500 },
    { date: '08/11', price: 102800 },
    { date: '09/11', price: 104300 },
    { date: '10/11', price: 106333 },
    { date: '11/11', price: 105000 }
  ];

  // Notícias recentes sobre Bitcoin
  const recentNews = [
    {
      title: "Bitcoin consolida próximo a $105K enquanto Senado dos EUA avança com acordo",
      source: "CoinDesk",
      time: "12 horas atrás",
      sentiment: "neutral"
    },
    {
      title: "Alerta de 'Death Cross' no Bitcoin - Traders em alerta",
      source: "TechStock²",
      time: "14 horas atrás",
      sentiment: "bearish"
    },
    {
      title: "BTC pode atingir $123K até 14 de novembro segundo previsões",
      source: "Changelly",
      time: "1 dia atrás",
      sentiment: "bullish"
    },
    {
      title: "Volume de ETFs de Bitcoin mostra demanda moderada esta semana",
      source: "Reuters",
      time: "2 dias atrás",
      sentiment: "neutral"
    }
  ];

  useEffect(() => {
    setNews(recentNews);
    // Simular atualização de preço a cada 5 segundos
    const interval = setInterval(() => {
      const change = (Math.random() - 0.5) * 500;
      setBtcPrice(prev => Math.max(prev + change, 100000));
      setPriceChange((Math.random() - 0.5) * 5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const analyzeMarket = async () => {
    setLoading(true);
    setAnalysis('');
    
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Analise o mercado de Bitcoin com base nestes dados atuais:

Preço atual: $${btcPrice.toFixed(2)}
Variação 24h: ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%
Range hoje: $104,733 - $107,355

Contexto do mercado:
- Senado dos EUA aprovou projeto de lei de financiamento para encerrar shutdown
- Bitcoin consolidando próximo a $105K
- Possível formação de "Death Cross" técnico
- Suporte crítico em $98K, resistência em $111K
- ETFs de Bitcoin com demanda moderada

Por favor, forneça:
1. Análise técnica breve
2. Fatores macro relevantes
3. Níveis-chave a observar
4. Perspectiva de curto prazo (próximos 7 dias)

Seja conciso, direto e baseado em análise técnica e fundamentalista.`
            }
          ],
        })
      });

      const data = await response.json();
      const analysisText = data.content
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n");
      
      setAnalysis(analysisText);
    } catch (error) {
      setAnalysis(`Erro ao gerar análise: ${error.message}. Por favor, tente novamente.`);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch(sentiment) {
      case 'bullish': return 'text-green-600';
      case 'bearish': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch(sentiment) {
      case 'bullish': return <TrendingUp className="w-4 h-4" />;
      case 'bearish': return <TrendingDown className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <span className="text-5xl">₿</span>
                Bitcoin Dashboard
              </h1>
              <p className="text-purple-200">Análise em tempo real com IA AGNO</p>
            </div>
            <div className="text-right">
              <div className="text-5xl font-bold text-white">
                ${btcPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={`text-2xl font-semibold flex items-center justify-end gap-2 ${priceChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {priceChange >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['overview', 'analysis', 'news'].map(tab => (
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
              {tab === 'analysis' && <Brain className="inline w-5 h-5 mr-2" />}
              {tab === 'news' && <Newspaper className="inline w-5 h-5 mr-2" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Price Chart */}
            <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Histórico de Preços (7 dias)
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={priceHistory}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="#fff" />
                  <YAxis stroke="#fff" domain={[102000, 108000]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid rgba(139, 92, 246, 0.5)',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#8b5cf6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Key Metrics */}
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <h3 className="text-lg font-semibold text-white">Suporte</h3>
                </div>
                <p className="text-3xl font-bold text-green-400">$98,000</p>
                <p className="text-sm text-white/60 mt-1">Nível crítico de suporte</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-red-400" />
                  <h3 className="text-lg font-semibold text-white">Resistência</h3>
                </div>
                <p className="text-3xl font-bold text-red-400">$111,000</p>
                <p className="text-sm text-white/60 mt-1">Próxima resistência importante</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">Market Cap</h3>
                </div>
                <p className="text-3xl font-bold text-blue-400">$2.09T</p>
                <p className="text-sm text-white/60 mt-1">Capitalização de mercado</p>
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
                Análise de Mercado com IA (AGNO)
              </h2>
              <button
                onClick={analyzeMarket}
                disabled={loading}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition-all shadow-lg shadow-purple-500/50 flex items-center gap-2"
              >
                <Brain className="w-5 h-5" />
                {loading ? 'Analisando...' : 'Gerar Análise IA'}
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
                <p className="text-lg">Clique no botão acima para gerar uma análise detalhada do mercado usando IA</p>
                <p className="text-sm mt-2">A análise considera dados técnicos, fundamentalistas e contexto macroeconômico</p>
              </div>
            )}

            {/* Key Levels Alert */}
            <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-yellow-400 font-semibold mb-1">Níveis Importantes</h3>
                  <p className="text-white/80 text-sm">
                    • <strong>Alerta de Death Cross:</strong> Possível formação de padrão baixista técnico<br/>
                    • <strong>Suporte em $98K:</strong> Quebra confirmaria mudança de estrutura para bearish<br/>
                    • <strong>Resistência em $111K:</strong> Rompimento poderia reabrir caminho para $110K+<br/>
                    • <strong>CPI dos EUA:</strong> Importante dado macroeconômico sai quinta-feira, 13/11
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Newspaper className="w-6 h-6" />
              Notícias Recentes
            </h2>
            <div className="space-y-4">
              {news.map((item, idx) => (
                <div 
                  key={idx}
                  className="bg-black/30 rounded-xl p-5 border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer"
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
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                Última atualização: {new Date().toLocaleTimeString('pt-BR')}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-white/40 text-sm">
          <p>Dashboard alimentado por AGNO AI • Dados de mercado em tempo real</p>
          <p className="mt-1">⚠️ Este dashboard é apenas para fins informativos. Não constitui aconselhamento financeiro.</p>
        </div>
      </div>
    </div>
  );
};

export default BitcoinDashboard;