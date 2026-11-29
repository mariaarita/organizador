# 📚 Organizador de Estudos e Tarefas Escolar

> Projeto Integrador — CETI José Narciso da Rocha Filho, 2026

Aplicação web **100% Client-Side** (sem backend, sem instalação) para estudantes do ensino médio e técnico gerenciarem tarefas escolares, cronômetros Pomodoro e anotações rápidas, tudo salvo automaticamente no navegador via `localStorage`.

---

## 🎨 Identidade Visual

| Cor | Uso |
|-----|-----|
| `#D6E6F2` — Azul-claro suave | Fundo de todas as telas |
| `#FFFFFF` — Branco | Cards e formulários |
| `#3572B0` — Azul principal | Botões primários e aba ativa |
| `#F3C18F` — Pêssego | Cabeçalho do Pomodoro e tarefa concluída |
| `#D9383A` — Vermelho | Ícone de exclusão (lixeira) |

---

## 🖥️ Telas da Aplicação

### Tela 1 — Autenticação Local
Exibida sempre que não houver sessão ativa.

- **Login** com usuário ou e-mail + senha (botão **Visualizar** alterna visibilidade)
- **Criar Nova Conta** — nome de usuário obrigatório, e-mail opcional, senha obrigatória; impede usuários duplicados
- **Esqueceu a senha?** — redefinição direta informando usuário/e-mail e nova senha; não apaga dados salvos

### Tela 2 — Pomodoro + Lista de Tarefas
Exibida após o login, com cabeçalho (`ORGANIZADOR DE ESTUDOS`, nome do estudante e botão **Sair**) e menu inferior.

- **Cronômetro Pomodoro** (card esquerdo): visor `25:00`, botões **INICIAR / PAUSAR / REINICIAR**; alerta visual ao zerar
- **Lista de Tarefas** (card direito): adicionar com `Enter` ou botão `+ ADICIONAR`; clicar na tarefa marca como concluída (círculo pêssego + texto riscado); lixeira vermelha exclui; tudo persistido por usuário no `localStorage`

### Tela 3 — Bloco de Anotações em Cards
Acessível pela aba **Anotações** no menu inferior.

- Campo de texto + botão **ADICIONAR NOVA ANOTAÇÃO** (ou `Ctrl+Enter`)
- Grade responsiva de cards brancos; cada card exibe o texto, um **checkbox** (marca como revisada) e uma **lixeira vermelha** (exclui)
- Anotações mais recentes aparecem primeiro

---

## 🗂️ Estrutura de Arquivos

```
organizador/
├── index.html          ← Ponto de entrada único (Single-Page App)
├── css/
│   └── style.css       ← Estilos globais, paleta e responsividade
├── js/
│   └── app.js          ← Toda a lógica (6 módulos Vanilla JS)
├── docs/
│   └── specs/          ← Especificações, plano e checklist do projeto
└── README.md
```

---

## ▶️ Como Abrir no Navegador

Não é necessário instalar nada. Basta:

1. Faça o download ou clone este repositório
2. **Dê duplo clique** no arquivo `index.html` — ele abrirá diretamente no seu navegador padrão
3. Ou use **Ctrl+O** no navegador e selecione o arquivo `index.html`

> ⚠️ Todos os dados (cadastro, sessão, tarefas e anotações) são salvos **apenas no navegador** que você usar, via `localStorage`. Limpar os dados do navegador apagará os dados do app.

---

## 🧪 Fluxo de Teste Completo

1. **Conta:** cadastrar sem e-mail → fazer login → sair → usar "Esqueceu a senha?" → entrar com nova senha
2. **Tarefas:** adicionar `"Entregar relatório do técnico"` → marcar como concluída → excluir
3. **Pomodoro:** iniciar em `25:00` → pausar (congela) → reiniciar (volta para `25:00`)
4. **Anotações:** criar dois cards → marcar checkbox de um → excluir o outro → alternar abas
5. **Persistência:** recarregar com `F5` e confirmar que sessão, tarefas e anotações continuam salvas

---

## 🛠️ Tecnologias Utilizadas

- **HTML5** semântico (Single-Page, sem frameworks)
- **CSS3** puro com variáveis (`:root`), Flexbox, Grid e media queries
- **JavaScript Vanilla ES6+** (módulos IIFE, `localStorage`, `setInterval`)
- **Zero dependências externas** — sem React, Vue, Bootstrap ou npm

---

## 👩‍💻 Equipe

Projeto desenvolvido para o Projeto Integrador do CETI José Narciso da Rocha Filho — 2026.
