# Checklist de Tarefas — Organizador de Estudos e Tarefas Escolar (MVP)

## Etapa 1: Estrutura Base e Identidade Visual
- [x] **Tarefa 1.1:** Criar o arquivo `index.html` na raiz com a estrutura semântica base, links para CSS/JS, cabeçalho (`#app-header`) e menu inferior (`#app-bottom-nav`).
- [x] **Tarefa 1.2:** Criar o arquivo `css/style.css` com as variáveis de cor (`#D6E6F2`, `#FFFFFF`, `#3572B0`, `#F3C18F`, `#D9383A`), reset CSS, estilos dos botões, cards e barra de navegação inferior padronizada.

## Etapa 2: Tela 1 — Autenticação Local (Login, Cadastro e Redefinição)
- [x] **Tarefa 2.1:** Adicionar o HTML e CSS da `#view-auth` (título `ORGANIZADOR DE ESTUDOS`, ilustração SVG de boas-vindas e card com os formulários de Login, Criar Nova Conta e Esqueceu a senha).
- [x] **Tarefa 2.2:** Implementar no `js/app.js` os módulos `StorageModule`, `AuthModule` (cadastro com usuário obrigatório e e-mail opcional, login, botão Visualizar senha, redefinição direta de senha e logout) e `NavigationModule`.
- [ ] **Validação 1:** Abrir `index.html` no navegador, criar uma conta sem e-mail, testar o "Esqueceu a senha?" e fazer login.

## Etapa 3: Tela 2 — Cronômetro Pomodoro e Lista de Tarefas
- [x] **Tarefa 3.1:** Adicionar o HTML e CSS da `#view-tarefas` com grid de duas colunas (card Pomodoro à esquerda e card Lista de Tarefas à direita).
- [x] **Tarefa 3.2:** Implementar no `js/app.js` o `PomodoroModule` (contagem regressiva de `25:00`, botões `INICIAR`, `PAUSAR`, `REINICIAR` e aviso ao zerar) e o `TasksModule` (adicionar, marcar como concluída com círculo pêssego e texto riscado, excluir e salvar no `localStorage`).
- [ ] **Validação 2:** Testar o cronômetro e as tarefas no navegador, recarregando com `F5` para confirmar que continuam salvos.

## Etapa 4: Tela 3 — Bloco de Anotações em Cards
- [ ] **Tarefa 4.1:** Adicionar o HTML e CSS da `#view-anotacoes` seguindo a mesma paleta azul/branca (card superior para nova anotação e grade inferior para os cards individuais).
- [ ] **Tarefa 4.2:** Implementar no `js/app.js` o `NotesModule` (criar card de anotação, marcar/desmarcar checkbox, excluir na lixeira vermelha e salvar no `localStorage`) e ativar a troca entre as abas **Tarefas** e **Anotações** no menu inferior.
- [ ] **Validação 3:** Criar anotações, alternar entre as abas pelo menu inferior e recarregar com `F5`.

## Etapa 5: Acabamento, Responsividade e Entrega Final
- [ ] **Tarefa 5.1:** Revisar responsividade no celular/tablet e executar todos os testes do Apêndice A da documentação.
- [ ] **Tarefa 5.2:** Fazer o commit final e enviar todo o projeto pronto para o GitHub.