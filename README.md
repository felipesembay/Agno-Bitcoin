# 🚀 Crypto Dashboard AGNO - Dashboard de Criptomoedas com IA

Dashboard completo e profissional para análise de criptomoedas com dados em tempo real, análise automatizada e alertas personalizados.

![Dashboard Preview](https://img.shields.io/badge/Status-Produção-success) ![React](https://img.shields.io/badge/React-18.2-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue) ![Vite](https://img.shields.io/badge/Vite-5.0-purple)

## ✨ Funcionalidades Implementadas

### 1. 📊 Dados em Tempo Real (CoinGecko API)
- ✅ Preços atualizados a cada 30 segundos
- ✅ Histórico de preços com gráficos interativos
- ✅ Market Cap e Volume 24h
- ✅ Variação percentual em tempo real

### 2. 🪙 Múltiplas Criptomoedas
Suporte para 8 criptomoedas principais:
- Bitcoin (BTC)
- Ethereum (ETH)
- Ripple (XRP)
- Cardano (ADA)
- Solana (SOL)
- Polkadot (DOT)
- Dogecoin (DOGE)
- Binance Coin (BNB)

### 3. 📅 Períodos de Análise Flexíveis
- 7 dias
- 30 dias
- 90 dias
- 1 ano (365 dias)

### 4. 🔔 Sistema de Alertas de Preço
- Criação de alertas personalizados
- Notificações no navegador quando preço atingir o valor definido
- Alertas acima ou abaixo de valores específicos
- Gerenciamento visual de alertas ativos

### 5. 📰 Notícias em Tempo Real
- Integração com CryptoCompare API
- Notícias filtradas por criptomoeda
- Análise de sentimento (Bullish/Bearish/Neutro)
- Links diretos para fontes

### 6. 🤖 Análise Automática com IA
- Análise técnica automatizada
- Cálculo de níveis de suporte e resistência
- Análise de volatilidade
- Sentimento de mercado
- Recomendações baseadas em dados

## 🛠️ Tecnologias Utilizadas

- **React 18** - Interface de usuário
- **TypeScript** - Tipagem estática
- **Vite** - Bundler ultra-rápido
- **Tailwind CSS** - Estilização moderna
- **Recharts** - Gráficos interativos
- **Lucide React** - Ícones modernos
- **CoinGecko API** - Dados de criptomoedas
- **CryptoCompare API** - Notícias

## 🚀 Como Executar

### Pré-requisitos
- Node.js 16+ instalado
- npm ou yarn

### Instalação

1. Clone o repositório ou navegue até a pasta do projeto:
```bash
cd "Agno - Bitcoin"
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Abra seu navegador em: **http://localhost:5173**

### Build para Produção

```bash
npm run build
```

Os arquivos otimizados estarão na pasta `dist/`.

## 📱 Funcionalidades da Interface

### Aba "Visão Geral"
- Gráfico de histórico de preços com área preenchida
- Cards com Market Cap e Volume 24h
- Máximas e mínimas do período
- Design responsivo e moderno

### Aba "Análise IA"
- Análise técnica automática
- Estatísticas do período (variação, alta, baixa, média)
- Análise rápida (tendência, volatilidade, sentimento)
- Níveis de suporte e resistência calculados

### Aba "Notícias"
- Feed de notícias atualizado
- Análise de sentimento visual
- Links clicáveis para notícias completas
- Timestamp das publicações

### Aba "Alertas"
- Formulário para criar alertas
- Lista de alertas ativos
- Status visual dos alertas acionados
- Notificações do navegador

## 🎨 Design

- **Tema**: Dark mode com gradiente roxo/azul
- **Efeitos**: Backdrop blur, glassmorphism
- **Responsivo**: Funciona em desktop, tablet e mobile
- **Acessibilidade**: Contraste adequado e elementos interativos

## 🔑 APIs Utilizadas

### CoinGecko API (Gratuita)
- **Endpoint de preços**: `/api/v3/simple/price`
- **Endpoint de histórico**: `/api/v3/coins/{id}/market_chart`
- **Sem necessidade de API key**
- **Rate limit**: Generoso para uso pessoal

### CryptoCompare API (Gratuita)
- **Endpoint de notícias**: `/data/v2/news`
- **Sem necessidade de API key**
- **Fallback para notícias mockadas se API falhar**

## 📈 Melhorias Futuras Possíveis

- [ ] Adicionar mais criptomoedas
- [ ] Gráficos de velas (candlestick)
- [ ] Comparação lado a lado de múltiplas cryptos
- [ ] Integração com wallets
- [ ] Modo claro/escuro toggle
- [ ] Exportação de dados para CSV
- [ ] Indicadores técnicos (RSI, MACD, Bollinger Bands)
- [ ] Portfolio tracking
- [ ] Integração com mais fontes de notícias

## ⚠️ Avisos Importantes

1. **Não é aconselhamento financeiro**: Este dashboard é apenas para fins informativos e educacionais.
2. **DYOR**: Sempre faça sua própria pesquisa antes de investir.
3. **APIs gratuitas**: As APIs usadas são gratuitas mas podem ter limitações de rate.
4. **Notificações**: Para receber alertas, habilite as notificações no navegador.

## 📝 Estrutura do Projeto

```
Agno - Bitcoin/
├── src/
│   ├── App.tsx          # Componente principal
│   ├── main.tsx         # Entry point
│   └── index.css        # Estilos globais
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 🤝 Contribuições

Sinta-se à vontade para fazer fork, abrir issues ou enviar pull requests!

## 📄 Licença

Este projeto é open source e está disponível para uso pessoal e educacional.

---

**Desenvolvido com ❤️ usando React, TypeScript e APIs gratuitas de criptomoedas**

🔗 Dados fornecidos por: CoinGecko & CryptoCompare
