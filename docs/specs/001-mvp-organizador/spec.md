# Especificação Funcional — Organizador de Estudos e Tarefas Escolar (MVP)

## 1. Visão Geral
Aplicação web Single-Page 100% Client-Side composta por 3 visões principais (Autenticação, Tarefas + Pomodoro e Anotações), com identidade visual padronizada em tons suaves de azul (`#D6E6F2` e `#3572B0`), branco (`#FFFFFF`) e detalhes em pêssego (`#F3C18F`), utilizando `localStorage` para persistência automática.

---

## 2. Requisitos Funcionais por Tela

### Tela 1: Autenticação Local (Login, Cadastro e Redefinição de Senha)
Exibida sempre que não houver uma sessão ativa registrada no `localStorage`.
* **RF01.1 — Login:**
  * Exibe o título `ORGANIZADOR DE ESTUDOS`, ilustração/mensagem de boas-vindas (*"Olá, Estudante! Bem-vindo ao seu Organizador de Estudos. Mantenha o foco, alcance seus objetivos!"*) e card central branco.
  * Campos: **Usuário ou E-mail** e **Senha** (com botão **Visualizar** que alterna entre senha oculta e texto visível).
  * Ações: botão **ACESSAR MINHA CONTA**, link **Esqueceu a senha?** e link **Criar Nova Conta**.
  * Validação: verifica se o usuário ou e-mail e a senha conferem com um cadastro salvo no `localStorage`; exibe mensagem clara caso os dados estejam incorretos.
* **RF01.2 — Criar Nova Conta:**
  * Alterna o card para o formulário de cadastro local com: **Nome de usuário** (obrigatório), **E-mail** (opcional) e **Senha** (obrigatória, com botão **Visualizar**).
  * Impede cadastro com usuário/senha em branco ou nome de usuário já existente. Ao concluir, salva no `localStorage` e permite entrar na conta.
* **RF01.3 — Esqueceu a senha? (Redefinição Direta):**
  * Alterna o card para o formulário de recuperação informando **Usuário ou E-mail cadastrado** e **Nova senha**.
  * Localiza o cadastro no `localStorage`, substitui pela nova senha e retorna à tela de Login com mensagem de confirmação (ou avisa se o usuário não existir).

### Tela 2: Tarefas e Cronômetro Pomodoro
Exibida logo após o login, mantendo cabeçalho com o título `ORGANIZADOR DE ESTUDOS`, identificação do estudante logado e botão **Sair** (encerra a sessão sem apagar os dados salvos).
* **RF02 — Cronômetro Pomodoro (Card Esquerdo):**
  * Cabeçalho do card em pêssego (`#F3C18F`) com título `POMODORO`, visor central iniciando em `25:00` (`MM:SS`) e 3 botões: **INICIAR** (azul `#3572B0`), **PAUSAR** e **REINICIAR**.
  * Decrementa 1 segundo por vez ao iniciar; congela ao pausar; retorna exatamente a `25:00` ao reiniciar; notifica visualmente ao zerar (`00:00`).
* **RF03 — Lista de Tarefas (Card Direito):**
  * Título `LISTA DE TAREFAS` e listagem dinâmica das tarefas salvas no `localStorage`.
  * **Adicionar:** campo `Adicionar nova tarefa...` e botão azul `+ ADICIONAR` (funciona ao clicar ou pressionar `Enter`; ignora texto vazio).
  * **Concluir/Desmarcar:** clicar na tarefa alterna o status entre pendente e concluída (aplicando círculo pêssego com marca de check e texto riscado).
  * **Excluir:** clicar no ícone de lixeira vermelha (`#D9383A`) remove a tarefa da tela e do `localStorage`.

### Tela 3: Bloco de Anotações em Cards
Acessível pela aba **Anotações** no menu inferior, seguindo exatamente a mesma paleta de cores, cabeçalho e menu inferior da Tela 2.
* **RF04.1 — Criar Anotação:** Card superior contendo o campo `Digitar anotação...` e o botão azul `ADICIONAR NOVA ANOTAÇÃO`.
* **RF04.2 — Cards Individuais:** Exibe as anotações em grade de cards brancos arredondados. Cada card contém o texto da anotação, uma caixa de seleção (checkbox) no canto inferior esquerdo para marcar como concluída/revisada e um ícone de lixeira vermelha (`#D9383A`) no canto inferior direito para exclusão.

### Navegação Inferior Padronizada (Telas 2 e 3)
* **RF05 — Menu Inferior:** Barra fixa na parte inferior com os botões/abas **Tarefas** e **Anotações** (destacando a tela ativa) e o texto informativo *"Dados salvos localmente via localStorage"*.

---

## 3. Critérios de Aceite (Validação com a Banca)
1. **Fluxo de Conta:** Cadastrar usuário sem e-mail, fazer login, sair, redefinir senha pela opção *Esqueceu a senha?* e entrar com a nova senha.
2. **To-Do List:** Adicionar `"Entregar relatório do técnico"`, marcar como concluída (texto riscado) e excluir o item.
3. **Pomodoro:** Iniciar contagem a partir de `25:00`, pausar congelando o visor e reiniciar voltando para `25:00`.
4. **Anotações:** Criar dois cards de anotação, marcar um checkbox, excluir o outro e alternar entre as abas **Tarefas** e **Anotações** pelo menu inferior.
5. **Persistência:** Recarregar a página (`F5`) e confirmar que a sessão, as tarefas e os cards de anotações continuam salvos.