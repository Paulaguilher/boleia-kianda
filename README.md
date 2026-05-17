# 🚗 BoleiaPartilhada - Sistema Profissional de Caronas Coletivas

Um sistema completo e responsivo de caronas de alto padrão, projetado com **React**, **TypeScript** e **Tailwind CSS**, que atende a todos os requisitos operacionais, de segurança, arquitetura profissional e experiência do utilizador.

---

## 📋 Estrutura do Projeto

O projeto simula a arquitetura profissional especificada:

```text
projeto-caronas/
├── frontend/          -> Interface interativa construída em React (SPA)
├── backend/           -> Regras de negócio, controle de fluxos de autenticação e filtros avançados
├── database/          -> Persistência Relacional simulada via localStorage com operações CRUD em db.ts
├── images/            -> Avatares ricos e ilustrações integradas do Unsplash
└── docs/              -> Documentação completa de rotas, fluxos de utilizadores e auditorias
```

---

## 🛡️ Requisitos Técnicos e Segurança

### 1. Sistema de Autenticação & Proteção de Rotas
*   **Registo de Contas**: Suporta uploads de foto (avatars predefinidos) e dados de veículo para condutores.
*   **Criptografia Simulada**: Demonstração em tempo real do processo de encriptação de senha com salt em hash SHA-256 na interface de Registo.
*   **Proteção contra SQL Injection e XSS**: Filtros de higienização ativos que limpam caracteres nocivos dos inputs antes de realizar buscas.

### 2. Base de Dados Relacional (Simulada)
O sistema utiliza uma estrutura relacional indexada guardada em `localStorage` sob a chave `sistema_caronas_db`:
*   `utilizadores`: `id`, `nome`, `email`, `senha_hash`, `tipo`, `foto`, `saldo`, `rating`, `bloqueado`, `verificado`.
*   `viagens`: `id`, `origem`, `destino`, `data`, `hora`, `preco`, `vagas_totais`, `vagas_disponiveis`, `motorista_id`, `estado`, `paragens`.
*   `reservas`: `id`, `viagem_id`, `passageiro_id`, `vagas_reservadas`, `estado`, `metodo_pagamento`, `preco_total`.
*   `avaliacoes` e `mensagens`: Registos de feedbacks cruzados e chat em tempo real.

### 3. Integração com APIs Externas (Simuladas & Funcionais)
*   **API de Localização e Mapas**: Utilização de um mapa dinâmico SVG com traçado de rotas animado, cálculo real de distância, estimativa de duração de viagem e economia de CO₂.
*   **API de Pagamentos**: Fluxo com spinner de processamento simulado para **PIX** (com geração de QRCode e Copia-e-Cola) e **Cartão de Crédito** (com validação e formatação de número em tempo real).
*   **Cupões de Desconto**: Códigos promocionais ativos como `BEMVINDO5` (20% de desconto) e `CARONA10` (10% de desconto) aplicados instantaneamente sobre o valor da reserva.

---

## 👥 Credenciais de Teste

Para testar as funcionalidades exclusivas de cada tipo de utilizador, utilize as credenciais predefinidas a seguir:

| Papel | Email | Palavra-passe / Senha | Funcionalidades Principais |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@carona.com` | `admin123` | Dashboard com estatísticas, bloqueio/verificação de contas, moderação de denúncias/avaliações, exportação de relatórios em PDF/CSV. |
| **Motorista** | `carlos@carona.com` | `carlos123` | Publicar nova carona com paragens, gerir reservas (aceitar/rejeitar), atualizar estado da viagem, ver histórico de ganhos. |
| **Motorista** | `ana@carona.com` | `ana123` | Publicar nova carona, aceitar passageiros, gerir faturamento. |
| **Passageiro** | `bruno@carona.com` | `bruno123` | Procurar caronas, reservar assentos com cupão, chat com motorista, histórico de viagens e download de comprovativos de viagem. |
| **Passageiro** | `mariana@carona.com` | `mariana123` | Procurar caronas por preço/vagas, favoritar viagens, avaliar motoristas. |

---

## 🌟 Funcionalidades Extraordinárias
1.  **Suporte Multilingue**: Tradução em tempo real para **Português (PT-BR)**, **Inglês (EN)** e **Espanhol (ES)**.
2.  **Modo Claro e Escuro**: Alternância fluida do tema de cor em todo o painel.
3.  **Histórico de Ganhos Gráfico**: Visualização de estatísticas de vendas em gráficos de barra dinâmicos construídos com Tailwind e SVG.
4.  **Segurança Terminal**: Log de auditoria do sistema exibido no Painel do Administrador simulando defesas cibernéticas corporativas.
