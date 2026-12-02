<div align="center">
  <img src="./assets/adaptive-icon.png" alt="Peny Logo" width="110" />
  <h1>Peny</h1>
  <p>
    <strong>Um jeito simples, rápido e offline-first de acompanhar seus gastos pessoais.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo 54" />
    <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Native 0.81" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/NativeWind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" alt="NativeWind v4" />
    <img src="https://img.shields.io/badge/Jest-Testing-C21325?style=flat-square&logo=jest&logoColor=white" alt="Jest" />
  </p>
</div>

---

## Sobre o projeto

O **Peny** é um aplicativo mobile de controle financeiro pessoal focado em agilidade, clareza visual e privacidade. Ele foi pensado para reduzir ao máximo o atrito na hora de registrar um gasto, organizar despesas por categorias personalizadas e visualizar para onde o seu dinheiro está indo — tudo armazenado localmente no dispositivo, sem precisar criar conta.

---

## Funcionalidades

- **Registro rápido de gastos**: fluxo direto ao ponto com input monetário formatado em tempo real, seleção de forma de pagamento (**Crédito**, **Débito** e **Pix**) e suporte a **parcelamento** no cartão de crédito com distribuição automática das parcelas mês a mês.
- **Dashboard interativo**:
  - Resumo financeiro filtrável por **Dia**, **Mês** e **Total**.
  - **Gráfico de Rosca** para distribuição de gastos por categoria.
  - **Gráfico de Tendência** com indicadores de **pico** e **média** no período.
  - Histórico de transações agrupado por data com remoção rápida.
- **Categorias personalizáveis**: crie, edite e remova categorias escolhendo **cor** (com color picker interativo) e **ícone** (com busca integrada).
- **Exportação e importação em CSV**: faça backup ou importe seus gastos a partir de arquivos `.csv` diretamente pelo sistema de arquivos do dispositivo.
- **Multi-idioma e multi-moeda**:
  - Interface disponível em **Português**, **Inglês** e **Espanhol**.
  - Suporte a **48 moedas** internacionais (`BRL`, `USD`, `EUR`, `GBP`, `JPY`, entre outras) com formatação automática por localidade.
- **Temas dinâmicos**: alternância entre tema **Claro**, **Escuro** e **Sistema**, com suporte a layout *edge-to-edge* e animações fluidas.
- **100% offline-first**: perfil, preferências, categorias e transações ficam salvos localmente via `AsyncStorage`.

---

## Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| **Core** | React Native `0.81`, React `19`, Expo `54` (New Architecture + Hermes), TypeScript `5.9` |
| **Estilização & UI** | NativeWind v4, Tailwind CSS, Lucide React Native, Reanimated Color Picker |
| **Animações & Gestos** | React Native Reanimated v4, React Native Gesture Handler, `@gorhom/bottom-sheet` v5 |
| **Gráficos** | `react-native-gifted-charts`, `react-native-svg`, `react-native-linear-gradient` |
| **Armazenamento & Arquivos** | AsyncStorage, Expo File System, Expo Sharing, Expo Document Picker |
| **Internacionalização** | `i18next`, `react-i18next` |
| **Testes** | Jest, `jest-expo`, `@testing-library/react-native` |

---

## Estrutura do projeto

```text
peny/
├── assets/                 # Ícones (Android/iOS/Web) e splash screens (light/dark)
├── src/
│   ├── components/         # Modais, gráficos, cards, inputs e seus testes (__tests__)
│   ├── constants/          # Catálogo de moedas suportadas
│   ├── context/            # Contextos globais (Theme, Preferences, Dialog)
│   ├── hooks/              # Hooks de domínio (useTransactions, useUserProfile, useThemeColors...)
│   ├── i18n/               # Traduções (pt, en, es) e configuração do i18next
│   ├── screens/            # Telas principais (WelcomeScreen, AddScreen, DashboardScreen)
│   └── utils/              # Formatadores de moeda e data
├── App.tsx                 # Boot da aplicação, providers e navegação entre telas
├── CODING_GUIDELINES.md    # Diretrizes de arquitetura, código, commits e testes
├── app.json                # Configurações do Expo (Android, iOS, plugins)
└── eas.json                # Perfis de build do EAS (development, preview, production)
```

---

## Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) (LTS recomendado) ou [Bun](https://bun.sh/)
- [Expo CLI](https://docs.expo.dev/) e ambiente configurado para Android Studio (emulador/dispositivo) ou Xcode (iOS)

### Instalação

1. Clone o repositório:

```bash
git clone https://github.com/gustavohnsv/peny.git
cd peny
```

2. Instale as dependências:

```bash
bun install
# ou
npm install
```

3. Inicie o servidor de desenvolvimento:

```bash
bun run start
# ou
npm start
```

4. Execute na plataforma desejada:

```bash
# Android
bun run android

# iOS
bun run ios

# Web
bun run web
```

> **Dica para testes rápidos:** durante o onboarding inicial, criar o perfil com o nome `John Doe` ou apelido `@johndoe` gera automaticamente transações fictícias para explorar o dashboard e os gráficos.

---

## Testes

O projeto conta com suíte de testes unitários e de componentes localizada nas pastas `__tests__` de cada módulo.

```bash
# Executar todos os testes
bun run test

# Executar com relatório de cobertura
bun run test:coverage
```

---

## Formato de exportação/importação CSV

Os arquivos exportados e aceitos na importação seguem o seguinte cabeçalho e estrutura:

```csv
Date,Category,Amount,PaymentMethod
2026-05-07T14:30:00.000Z,Alimentação,45.90,pix
2026-05-06T19:15:00.000Z,Transporte,18.50,debit
2026-05-05T12:00:00.000Z,Lazer,120.00,credit
```

- `Date`: data em formato ISO 8601 ou `DD/MM/AAAA`.
- `Category`: nome da categoria (categorias inexistentes são criadas automaticamente na importação).
- `Amount`: valor numérico do gasto.
- `PaymentMethod` *(opcional)*: `credit`, `debit` ou `pix`.

---

## Build com EAS

O projeto já está configurado com perfis no `eas.json` (`development`, `preview` para APK Android e `production`):

```bash
eas build --platform android --profile preview
```

---

## Diretrizes de desenvolvimento

Para contribuir ou manter o padrão do projeto (sistema de temas sem cores fixas, animações, cobertura de testes e padrão de commits), consulte o arquivo [CODING_GUIDELINES.md](./CODING_GUIDELINES.md).
