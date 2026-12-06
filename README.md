# StockStrategy — Frontend Demo

A frontend-only **React + TypeScript + Tailwind CSS** demo application for screening Indian equities, building technical strategies, managing watchlists, and inspecting charts with the **TradingView Advanced Chart Widget**.

> **Note:** All market data, stock prices, 5,000-stock universe entries, and scanner results in this demo are **simulated** for presentation purposes and do not represent live market information.

## Features

- **Admin Overview**: Key universe statistics, simulated NIFTY 50 / BANK NIFTY cards, recent scanner activity, strategy performance bars, and published watchlists.
- **5,000-Stock Simulated Universe**: Deterministic NSE/BSE stock dataset with search, exchange/sector filters, and pagination.
- **Interactive Stock Scanner**: Simulated scan progress (`0% → 100%`) with `All` / `Matches` filtering.
- **Frontend EMA & Supertrend Engine**: TypeScript calculations for EMA (`9`, `20`, `50`, `200`) and ATR-based Supertrend signals.
- **Strategy Builder**: Create, edit, and delete strategies with `AND` / `OR` rule logic and confirmation modals.
- **Watchlist Management**: Create watchlists, add/remove stocks, and publish/unpublish watchlists to the User Dashboard.
- **Read-Only User Dashboard**: Automatically displays published watchlists with search, sorting, and chart navigation.
- **TradingView Advanced Chart Widget**: Live embedded chart widget synced with Dark/Light mode.
- **LocalStorage Persistence**: Strategies, watchlists, and indicator settings persist across browser reloads.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v3**
- **TradingView Advanced Chart Widget**

## Project Structure

```text
src/
├── components/
│   ├── ConfirmModal.tsx
│   └── Toast.tsx
├── data/
│   └── stockUniverse.ts
├── pages/
│   ├── OverviewPage.tsx
│   ├── StocksPage.tsx
│   ├── ScannerPage.tsx
│   ├── StrategiesPage.tsx
│   ├── WatchlistsPage.tsx
│   ├── SettingsPage.tsx
│   ├── UserWatchlistsPage.tsx
│   └── StockDetailPage.tsx
├── utils/
│   ├── indicators.ts
│   └── storage.ts
├── App.tsx
├── main.tsx
└── types.ts
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npx tsc --noEmit
npm run build
```
