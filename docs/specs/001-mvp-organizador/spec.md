# Especificação Funcional — Organizador de Estudos e Tarefas Escolar (v1.1)

## 1. Visão Geral
Aplicação web Single-Page 100% Client-Side composta por 3 visões principais (Autenticação, Tarefas + Pomodoro/Histórico e Anotações), com identidade visual padronizada em tons suaves de azul (`#D6E6F2` e `#3572B0`), branco (`#FFFFFF`) e detalhes em pêssego (`#F3C18F`), utilizando `localStorage` para persistência automática e suporte a backup manual em JSON.

---

## 2. Requisitos Funcionais por Tela

### Tela 1: Autenticação Local (Login, Cadastro e Redefinição de Senha)
Exibida sempre que não houver uma sessão ativa registrada no `localStorage`.
* **RF01.1 — Login e Destaque para Primeiro Acesso:**
  * Exibe o título `ORGANIZADOR DE ESTUDOS`, ilustração/mensagem de boas-vindas (*"Olá, Estudante! Bem-vindo ao seu Organizador de Estudos. Mantenha o foco, alcance seus objetivos!"*) e card central branco.
  * Campos: **Usuário ou E-mail** e **Senha** (com botão **Visualizar** que alterna entre senha oculta e texto visível).
  * Ações: botão **ACESSAR MINHA CONTA**, link **Esqueceu a senha?**, link **Criar Nova Conta** e um **bloco de destaque para primeiro acesso** com o aviso *"Primeiro acesso? Você precisa criar uma conta antes de entrar."* e o botão secundário evidente **CRIAR MINHA CONTA AGORA**.
  * Validação:
    * Caso não exista nenhuma conta cadastrada com o usuário ou e-mail informado, exibe a mensagem: *"Conta não encontrada. Se este é o seu primeiro acesso, clique em Criar Minha Conta Agora."*
    * Caso a conta exista mas a senha esteja incorreta, exibe mensagem clara de erro.
* **RF01.2 — Criar Nova Conta:**
  * Alterna o card para o formulário de cadastro local com: **Nome de usuário** (obrigatório), **E-mail** (opcional) e **Senha** (obrigatória, com botão **Visualizar**).
  * Impede cadastro com usuário/senha em branco ou nome de usuário já existente. Ao concluir, salva no `localStorage` e permite entrar na conta.
* **RF01.3 — Esqueceu a senha? (Redefinição Direta):**
  * Alterna o card para o formulário de recuperação informando **Usuário ou E-mail cadastrado** e **Nova senha**.
  * Localiza o cadastro no `localStorage`, substitui pela nova senha e retorna à tela de Login com mensagem de confirmação (ou avisa se o usuário não existir).

### Tela 2: Tarefas, Cronômetro Pomodoro e Histórico de Estudos
Exibida logo após o login, mantendo cabeçalho com o título `ORGANIZADOR DE ESTUDOS`, identificação do estudante logado e botão **Sair** (encerra a sessão sem apagar os dados salvos).
* **RF02 — Cronômetro Pomodoro com Timestamp Real (Card Esquerdo):**
  * Cabeçalho do card em pêssego (`#F3C18F`) com título `POMODORO`, visor central iniciando em `25:00` (`MM:SS`) e 3 botões: **INICIAR** (azul `#3572B0`), **PAUSAR** e **REINICIAR**.
  * Ao iniciar, registra `inicioTimestamp`, `fimPrevistoTimestamp` e `rodando: true` no `localStorage` vinculados ao usuário.
  * O tempo restante é calculado continuamente pela diferença real (`Math.max(0, Math.ceil((fimPrevistoTimestamp - Date.now()) / 1000))`), evitando congelamento quando a aba perde foco ou a tela do celular é bloqueada.
  * Atualiza imediatamente o visor no evento `visibilitychange` e restaura um Pomodoro em andamento após recarregar a página (`F5`).
  * Pausa congela o tempo restante atual no `localStorage`; reiniciar retorna exatamente a `25:00`; notifica visualmente ao zerar (`00:00`).
* **RF03 — Lista de Tarefas (Card Direito):**
  * Título `LISTA DE TAREFAS` e listagem dinâmica das tarefas salvas no `localStorage`.
  * **Adicionar:** campo `Adicionar nova tarefa...` e botão azul `+ ADICIONAR` (funciona ao clicar ou pressionar `Enter`; ignora texto vazio).
  * **Concluir/Desmarcar:** clicar na tarefa alterna o status entre pendente e concluída (aplicando círculo pêssego com marca de check e texto riscado).
  * **Excluir:** clicar no ícone de lixeira vermelha (`#D9383A`) remove a tarefa da tela e do `localStorage`.
* **RF06 — Histórico de Sessões de Estudo (Card Inferior):**
  * Sempre que um ciclo Pomodoro for concluído, registra automaticamente no array `historicoEstudos` do usuário no `localStorage`: `id`, `data` (`DD/MM/AAAA`), `horaInicio` (`HH:MM`), `horaFim` (`HH:MM`) e `duracaoMinutos`.
  * Exibe na Tela 2 o card `HISTÓRICO DE ESTUDOS` com o total de minutos estudados, a lista de sessões concluídas e opção para limpar o histórico.

### Tela 3: Bloco de Anotações em Cards
Acessível pela aba **Anotações** no menu inferior, seguindo exatamente a mesma paleta de cores, cabeçalho e menu inferior da Tela 2.
* **RF04.1 — Criar Anotação:** Card superior contendo o campo `Digitar anotação...` e o botão azul `ADICIONAR NOVA ANOTAÇÃO`.
* **RF04.2 — Cards Individuais:** Exibe as anotações em grade de cards brancos arredondados. Cada card contém o texto da anotação, uma caixa de seleção (checkbox) no canto inferior esquerdo para marcar como concluída/revisada e um ícone de lixeira vermelha (`#D9383A`) no canto inferior direito para exclusão.

### Navegação Inferior Padronizada e Proteção de Dados (Telas 2 e 3)
* **RF05 — Menu Inferior:** Barra fixa na parte inferior com os botões/abas **Tarefas** e **Anotações** (destacando a tela ativa) e o texto informativo *"Dados salvos localmente via localStorage"*.
* **RF07 — Exportar e Importar Backup JSON:**
  * Botões discretos **Exportar Dados** e **Importar Dados** no menu inferior.
  * **Exportar Dados:** gera e baixa um arquivo `.json` contendo `tarefas`, `anotacoes` e `historicoEstudos` do usuário logado.
  * **Importar Dados:** lê um arquivo `.json` válido e restaura os dados no `localStorage` do usuário logado, atualizando imediatamente a interface.

---

## 3. Critérios de Aceite (Validação)
1. **Fluxo de Conta e Primeiro Acesso:** Verificar o aviso de primeiro acesso e botão **CRIAR MINHA CONTA AGORA**; tentar logar com usuário inexistente e validar mensagem orientativa; cadastrar usuário sem e-mail, sair, redefinir senha e entrar.
2. **To-Do List:** Adicionar `"Entregar relatório do técnico"`, marcar como concluída (texto riscado) e excluir o item.
3. **Pomodoro com Timestamp Real e Histórico:** Iniciar contagem a partir de `25:00`, alternar de aba ou recarregar com `F5` confirmando que o tempo continua correndo pelo relógio real; pausar e reiniciar; ao concluir um ciclo, verificar o registro criado no card **HISTÓRICO DE ESTUDOS** e a soma de minutos.
4. **Anotações:** Criar dois cards de anotação, marcar um checkbox, excluir o outro e alternar entre as abas **Tarefas** e **Anotações** pelo menu inferior.
5. **Backup e Persistência:** Exportar arquivo `.json`, limpar ou modificar dados, importar o arquivo `.json` e confirmar restauração completa; recarregar com `F5` confirmando persistência.