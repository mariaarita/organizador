# Plano Técnico — Organizador de Estudos e Tarefas Escolar (v2.0 — Firebase Firestore)

## 1. Arquitetura e Organização dos Arquivos
A aplicação mantém a estrutura Single-Page carregada diretamente a partir de `index.html`, evoluindo a camada de persistência para **Firebase Firestore** via **ES Modules CDN** (`https://www.gstatic.com/firebasejs/`):
* `index.html`: Estrutura semântica dividida em três visões principais alternadas via JavaScript (`#view-auth`, `#view-tarefas` e `#view-anotacoes`), cabeçalho superior (`#app-header`), barra de navegação inferior (`#app-bottom-nav`), toast discreto (`#app-toast`) e carregamento de `js/app.js` com `type="module"`.
* `css/style.css`: Estilização global, variáveis de cores (`:root`), sistema de grid/flexbox para os cards, bloco de primeiro acesso, card de histórico de estudos, estados visuais e media queries para responsividade em celulares e tablets.
* `js/app.js`: Módulo ES6+ contendo a inicialização do Firebase App/Firestore e módulos independentes de aplicação (`StorageModule`, `AuthModule`, `NavigationModule`, `PomodoroModule`, `TasksModule`, `HistoryModule`, `NotesModule`).

---

## 2. Sistema Visual e Padronização (CSS)
* **Variáveis de Cor (`:root`):**
  * `--bg-page: #D6E6F2` (fundo azul-claro suave em todas as telas)
  * `--bg-card: #FFFFFF` (cards e formulários)
  * `--primary: #3572B0` e `--primary-hover: #28598A` (botões principais e aba ativa)
  * `--accent-peach: #F3C18F` (topo do Pomodoro e indicador de tarefa concluída)
  * `--danger: #D9383A` (ícone de exclusão/lixeira)
  * `--text-main: #1F2937` e `--text-muted: #6B7280`
* **Layout das 3 Telas:**
  * **Tela 1 (`#view-auth`):** Título centralizado no topo; coluna esquerda com ilustração SVG educacional e mensagem de boas-vindas; coluna direita com card branco que alterna entre **Login** (com destaque de primeiro acesso e botão **CRIAR MINHA CONTA AGORA**), **Criar Nova Conta** e **Redefinir Senha**.
  * **Tela 2 (`#view-tarefas`):** Grid de 2 colunas no desktop (esquerda: card Pomodoro; direita: card Lista de Tarefas) empilhado em 1 coluna no celular, além do card **HISTÓRICO DE ESTUDOS** logo abaixo ocupando a largura do container.
  * **Tela 3 (`#view-anotacoes`):** Card superior centralizado para digitar e adicionar nova anotação; abaixo, grid responsivo (`repeat(auto-fill, minmax(260px, 1fr))`) exibindo os cards individuais de anotações.
  * **Menu Inferior Padronizado (`#app-bottom-nav`):** Barra fixa na base das Telas 2 e 3 com as abas **Tarefas / Anotações** centralizadas e o aviso *"Dados sincronizados na nuvem"* alinhado à direita.

---

## 3. Modelo de Dados no Firebase Firestore e Sessão Local
* **Projeto Firebase:** `organizador-estudos-6de20` (inicializado via `firebaseConfig`).
* **Coleção `usuarios`** (documentos com ID único por estudante):
  ```json
  {
    "id": "1711234567000",
    "usuario": "mariaarita",
    "email": "maria@exemplo.com",
    "senha": "123"
  }
  ```
* **Coleção `dados_usuarios`** (documento identificado pelo `id` do usuário: `dados_usuarios/{id}`):
  ```json
  {
    "tarefas": [
      {
        "id": 1711234567890,
        "texto": "Entregar relatório do técnico",
        "concluida": false
      }
    ],
    "anotacoes": [
      {
        "id": 1711234567999,
        "texto": "Revisar biologia para prova de amanhã.",
        "concluida": false
      }
    ],
    "historicoEstudos": [
      {
        "id": 1711236067890,
        "data": "04/12/2026",
        "horaInicio": "10:15",
        "horaFim": "10:40",
        "duracaoMinutos": 25
      }
    ],
    "pomodoro": {
      "rodando": false,
      "segundosRestantes": 1500,
      "inicioTimestamp": null,
      "fimPrevistoTimestamp": null,
      "cicloInicioTimestamp": null
    }
  }
  ```
* **`organizador_sessao` (`localStorage`):** Mantém apenas `{ "id": "...", "usuario": "..." }` para lembrar o estudante autenticado entre recarregamentos (`F5`), enquanto todos os dados de conta e estudo residem na nuvem.

---

## 4. Módulos JavaScript (`js/app.js` — ES Module)
1. **`StorageModule`:** Camada assíncrona (`async/await`) de acesso ao **Cloud Firestore** (`getUsuarios`, `createUsuario`, `updateUsuarioSenha`, `getDadosUsuario`, `updateCampoUsuario`, `saveDadosUsuario`) além do controle de sessão do navegador (`getSessao`, `setSessao`, `getCurrentUserId`). Utiliza `{ merge: true }` nas gravações de campos para evitar sobrescrita concorrente.
2. **`AuthModule`:** Gerencia login assíncrono consultando o Firestore (diferenciando conta não encontrada de senha incorreta), destaque de primeiro acesso, cadastro na coleção `usuarios`, redefinição direta de senha na nuvem, alternância de visibilidade da senha e logout.
3. **`NavigationModule`:** Alterna entre as visões (`auth`, `tarefas` e `anotacoes`), carrega os dados da nuvem ao autenticar e atualiza o destaque da aba ativa no menu inferior.
4. **`PomodoroModule`:** Controla o temporizador de 25 minutos (`1500` segundos) baseado em timestamps reais (`inicioTimestamp`, `fimPrevistoTimestamp`), salva transições no Firestore, recalcula em `visibilitychange`, restaura após `F5` ou login em outro dispositivo e registra sessões concluídas no histórico.
5. **`TasksModule`:** Renderiza, adiciona, marca/desmarca como concluída e exclui tarefas persistindo em `dados_usuarios/{id}.tarefas`.
6. **`HistoryModule`:** Renderiza a lista de sessões concluídas (`historicoEstudos`), calcula o total de minutos estudados e permite limpar o histórico no Firestore.
7. **`NotesModule`:** Renderiza, adiciona, marca/desmarca o checkbox e exclui os cards de anotações persistindo em `dados_usuarios/{id}.anotacoes`.

---

## 5. Estratégia de Testes
Abertura da aplicação via servidor local ou HTTP(S) (necessário para ES Modules `type="module"` sem bloqueio CORS de `file://`) validando: cadastro na coleção `usuarios`, login entre navegadores/máquinas diferentes, redefinição de senha na nuvem, Pomodoro com timestamp real e restauração em `F5`, registro automático em `historicoEstudos`, CRUD de tarefas e anotações no Firestore e remoção dos botões de backup manual mantendo *"Dados sincronizados na nuvem"* no rodapé.