# Plano Técnico — Organizador de Estudos e Tarefas Escolar (v1.1)

## 1. Arquitetura e Organização dos Arquivos
A aplicação seguirá a estrutura Single-Page Client-Side definida na Constituição:
* `index.html`: Estrutura semântica dividida em três visões principais alternadas via JavaScript (`#view-auth`, `#view-tarefas` e `#view-anotacoes`), além do cabeçalho superior (`#app-header`), da barra de navegação inferior (`#app-bottom-nav`) e do aviso flutuante discreto (`#app-toast`).
* `css/style.css`: Estilização global, variáveis de cores (`:root`), sistema de grid/flexbox para os cards, bloco de primeiro acesso, card de histórico de estudos, botões discretos de backup, estados visuais e media queries para responsividade em celulares e tablets.
* `js/app.js`: Lógica modularizada em responsabilidades independentes, sem dependências externas (usando ícones SVG nativos).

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
  * **Menu Inferior Padronizado (`#app-bottom-nav`):** Barra fixa na base das Telas 2 e 3 com botões discretos **Exportar Dados / Importar Dados** à esquerda, abas **Tarefas / Anotações** centralizadas e o aviso *"Dados salvos localmente via localStorage"* à direita.

---

## 3. Modelo de Dados no `localStorage` (JSON)
* **`organizador_usuarios`** (Array de contas locais):
  ```json
  [
    {
      "id": 1711234567000,
      "usuario": "mariaarita",
      "email": "maria@exemplo.com",
      "senha": "123"
    }
  ]
  ```
* **`organizador_sessao`** (Objeto do usuário logado ou `null`):
  ```json
  {
    "id": 1711234567000,
    "usuario": "mariaarita"
  }
  ```
* **`organizador_dados_[id]`** (Dados acadêmicos vinculados ao `id` do estudante logado):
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

---

## 4. Módulos JavaScript (`js/app.js`)
1. **`StorageModule`:** Lê e grava JSON com segurança no `localStorage` (`getUsuarios`, `saveUsuarios`, `getSessao`, `setSessao`, `getDadosUsuario`, `saveDadosUsuario`).
2. **`AuthModule`:** Gerencia login (diferenciando conta não encontrada de senha incorreta), destaque de primeiro acesso, cadastro local, redefinição direta de senha, alternância de visibilidade da senha e logout.
3. **`NavigationModule`:** Alterna entre as visões (`auth`, `tarefas` e `anotacoes`) e atualiza o destaque da aba ativa no menu inferior.
4. **`PomodoroModule`:** Controla o temporizador de 25 minutos (`1500` segundos) baseado em timestamps reais (`inicioTimestamp`, `fimPrevistoTimestamp`), persistência contínua no `localStorage`, recálculo em `visibilitychange`, restauração após `F5` e registro automático no histórico ao concluir.
5. **`TasksModule`:** Renderiza, adiciona, marca/desmarca como concluída e exclui tarefas no `localStorage`.
6. **`HistoryModule`:** Renderiza a lista de sessões concluídas (`historicoEstudos`), calcula o total de minutos estudados e permite limpar o histórico.
7. **`NotesModule`:** Renderiza, adiciona, marca/desmarca o checkbox e exclui os cards de anotações no `localStorage`.
8. **`BackupModule`:** Exporta backup `.json` (`tarefas`, `anotacoes` e `historicoEstudos`) e importa arquivos `.json` validando estrutura e restaurando os dados do usuário.

---

## 5. Estratégia de Migração Futura para Nuvem (Firebase / Supabase)
A aplicação adota uma separação estrita entre **regra de negócio / UI** (`AuthModule`, `TasksModule`, `NotesModule`, `HistoryModule`, `PomodoroModule`) e **camada de persistência** (`StorageModule`), seguindo o padrão *Adapter / Repository*:

1. **Interface Única de Persistência (`StorageModule`):** Nenhum módulo de tela acessa `window.localStorage` diretamente — toda leitura e gravação passa exclusivamente pelos métodos públicos de `StorageModule` (`getDadosUsuario`, `saveDadosUsuario`, `getUsuarios`, `saveUsuarios`, `getSessao`, `setSessao`).
2. **Compatibilidade do Contrato JSON:** A estrutura `organizador_dados_[id]` (`tarefas`, `anotacoes`, `historicoEstudos`, `pomodoro`) mapeia diretamente para um documento NoSQL por usuário (ex.: coleção `users/{uid}` no **Cloud Firestore / Firebase**) ou tabelas relacionais vinculadas a `user_id` via Row Level Security no **Supabase (PostgreSQL)**.
3. **Passos para Migração Sem Reescrever a UI:**
   * Substituir internamente o `AuthModule` por **Firebase Authentication** ou **Supabase Auth** (mantendo os mesmos IDs de formulário e fluxo de tela).
   * Converter os métodos de `StorageModule` para `async/await` apontando para o SDK do provedor escolhido (ou usar modo híbrido offline-first sincronizando `localStorage` com a nuvem).
   * Manter o formato de exportação/importação `.json` como mecanismo portátil de backup independente de fornecedor.

---

## 6. Estratégia de Testes
Abertura direta do `index.html` no navegador validando: fluxo de primeiro acesso e login inexistente, cadastro sem e-mail, redefinição de senha, Pomodoro com timestamp real em troca de aba e `F5`, gravação automática no histórico de estudos, CRUD de tarefas e anotações, exportação/importação de backup `.json` e responsividade.