# Constituição do Projeto — Organizador de Estudos e Tarefas Escolar

## 1. Identidade e Objetivo
Aplicação web voltada para estudantes do ensino médio e técnico (Projeto Integrador — CETI José Narciso da Rocha Filho, 2026) para centralizar a gestão de tarefas escolares, ciclos de foco (Pomodoro) e anotações rápidas em uma interface simples e intuitiva.

## 2. Stack Tecnológica e Restrições (Imutável)
* **Arquitetura:** 100% Client-Side Pure (sem backend, sem servidores e sem banco de dados externo).
* **Tecnologias Permitidas:** Apenas **HTML5 semântico**, **CSS3 puro** e **JavaScript Vanilla (ES6+)**.
* **Dependências:** Zero dependências externas (não usar React, Vue, Angular, Bootstrap, Tailwind ou pacotes npm).
* **Estrutura Single-Page:** Toda a aplicação roda a partir de um único `index.html`, alternando entre as visões (Login/Cadastro, Tarefas/Pomodoro e Anotações) via manipulação do DOM em JavaScript.

## 3. Estrutura Oficial de Pastas
```text
organizador/
├── .agent/
│   └── rules/
│       └── sdd.md
├── docs/
│   └── specs/
│       └── constitution.md
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
## 4. Persistência de Dados (`localStorage`)
* Todo armazenamento é automático e exclusivo na API nativa `localStorage` do navegador, em formato JSON.
* **Dados armazenados:**
  * **Usuário / Sessão:** Cadastro e login simulados localmente contendo `usuario` (obrigatório), `email` (opcional), `senha` (obrigatória) e redefinição direta de senha (informando usuário ou e-mail cadastrado e a nova senha), além do estado de sessão ativa.
  * **Tarefas:** Lista de objetos contendo `id`, `texto` e `concluida` (booleano).
  * **Anotações:** Lista de objetos contendo `id`, `texto` e `concluida` (booleano) para exibição em cards individuais.