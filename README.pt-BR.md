# Oficina Mecânica / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Sistema para oficina mecânica em Angular 19 + Tailwind: site público (serviços, agendar, contato) e gestão com dashboard (OSs abertas, faturamento, ticket médio, estoque baixo), ordens de serviço (itens + status), veículos, peças/estoque, agenda e clientes. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Ordens de serviço (serviços + peças)
- Veículos e histórico por placa
- Peças/estoque + estoque baixo
- Dashboard: OSs, faturamento, ticket
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Serviços: Vitrine e agendar
- Ordens: OS com itens e status
- Peças: Estoque e fornecedores
- Dashboard: OSs e faturamento

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `gerente@oficina.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, as, layout, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/autoshop-react
- Vue 3: https://github.com/danilo62x/autoshop-vue3
- Laravel 11: https://github.com/danilo62x/autoshop-laravel
- HTML estático: https://github.com/danilo62x/autoshop-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
