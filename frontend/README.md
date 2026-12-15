# SubFlow CRM — Front-End

Portal web SPA do **SubFlow CRM**, plataforma B2B2C para operação de clubes de assinatura, cobrança recorrente, logística de entregas, integração headless com sites externos e conformidade LGPD.

## Stack & Design System

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** + **Radix UI** (`src/components/ui`) + componentes de domínio (`src/components/subflow`)
- **Design Tokens (`src/styles/theme.css` / `src/styles/index.css`):** Light-first (`#FAFAFB` / `#6D28D9`) e Dark Mode (`#0B0C10` / `#7C3AED`), contraste WCAG 2.2 AA, tipografia `Plus Jakarta Sans` / `Inter` / `JetBrains Mono` (`tabular-nums`) e modo de densidade compacta (`body.density-compact`).
- **TanStack Router** (file-based routes em `src/routes/_authenticated/`) + **TanStack Query**
- **Zustand** (`src/stores/crm-data-store.ts`, `src/stores/preferences-store.ts`) + **React Hook Form** + **Zod**
- **Recharts** (`AreaChart`, `BarChart`) + **Lucide React** + **Sonner**
- **Vitest** (Browser Mode com Playwright Chromium) + **ESLint** + **Knip**

## Mapa de Telas (`/src/features/`)

| Rota | Módulo | Descrição |
| :--- | :--- | :--- |
| `/` | `dashboard` | Visão Geral com 4 KPIs (sparklines e meta de retenção), gráfico de evolução de assinaturas por período, funil de entregas e widgets configuráveis. |
| `/subscribers` | `subscribers` | Gestão de assinantes com filtros combináveis, PII mascarado (LGPD), linhas clicáveis para `SubFlowRecordModal` e exportação CSV protegida. |
| `/deliveries` | `deliveries` | Pipeline logístico por estágio, emissão de etiquetas individual ou em lote, impressão 10×15 e rastreamento. |
| `/inventory` | `inventory` | Controle de insumos com 4 KPIs padronizados, categorias e fornecedores, histórico de movimentações e desbloqueio automático de pedidos. |
| `/reviews` | `reviews` | Avaliações de assinantes com filtros por resposta, fotos, nota, ciclo e plano, resposta do clube e lightbox de imagens. |
| `/complaints` | `complaints` | Gestão de reclamações com fluxo completo de análise, tratativa, pedido de reposição ou estorno e lightbox de evidências. |
| `/plans` | `plans` | Catálogo de planos com repartição financeira de 1 pedido, lista estruturada de composição de insumos e modal de criação/edição com prévia ao vivo. |
| `/finance` | `finance` | Saldo disponível e a liberar, evolução de receita (`AreaChart`), composição do faturamento, receita por meio de pagamento, entradas vs. saques (`BarChart`), extrato filtrável e modal de solicitação de saque Pix. |
| `/integrations` | `integrations` | Hub de integração com sites externos em 3 camadas: (1) Sites Conectados e módulos habilitados, (2) Chaves de API, Domínios Autorizados (CORS), Segredo HMAC-SHA256 e Contratos REST API v1 + Webhooks de Saída com exemplos copiáveis e disparo de teste, (3) Monitor & Logs com reenvio de falhas. |
| `/settings` | `settings` | Configurações por bloco (`Geral`, `Clube`, `Aplicação`, `Perfil`) com menu lateral sticky em desktop, barra horizontal compacta no mobile e scroll spy. |

## Arquitetura de Pastas

```text
src/
├── components/
│   ├── layout/subflow-shell.tsx   # Shell responsivo (sidebar colapsável + drawer mobile)
│   ├── subflow/                   # PageHeader, KpiCard, SegmentedControl, StatusBadge, SettingRow, EntityDrawer
│   └── ui/                        # Primitivos Radix + Tailwind
├── context/theme-provider.tsx     # Alternância Claro / Escuro / Sistema
├── features/                      # Módulos de tela, dados mock, modais e testes (.test.tsx)
├── routes/_authenticated/         # Rotas tipadas TanStack Router
├── stores/                        # Estado reativo (crm-data-store.ts, preferences-store.ts)
└── styles/                        # Tokens CSS e regras globais (theme.css, index.css)
```

## Comandos

```bash
pnpm dev       # Servidor de desenvolvimento
pnpm build     # Typecheck + build de produção em dist/
pnpm lint      # Verificação ESLint
pnpm test      # Testes em Chromium headless (11 arquivos / 33 testes Vitest)
pnpm knip      # Auditoria de arquivos, exports e dependências sem uso
```
