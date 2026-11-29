# Plano Técnico — Organizador de Estudos e Tarefas Escolar (MVP)

## 1. Arquitetura e Organização dos Arquivos
A aplicação seguirá a estrutura Single-Page Client-Side definida na Constituição:
* `index.html`: Estrutura semântica dividida em três visões principais alternadas via JavaScript (`#view-auth`, `#view-tarefas` e `#view-anotacoes`), além do cabeçalho superior (`#app-header`) e da barra de navegação inferior (`#app-bottom-nav`), exibidos apenas quando há uma sessão ativa.
* `css/style.css`: Estilização global, variáveis de cores (`:root`), sistema de grid/flexbox para os cards, estados visuais (tarefa concluída/riscada, aba ativa, alerta de fim do Pomodoro) e media queries para responsividade em celulares e tablets.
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
  * **Tela 1 (`#view-auth`):** Título centralizado no topo; coluna esquerda com ilustração SVG educacional e mensagem de boas-vindas; coluna direita com card branco que alterna entre os formulários de **Login**, **Criar Nova Conta** e **Redefinir Senha**.
  * **Tela 2 (`#view-tarefas`):** Grid de 2 colunas no desktop (esquerda: card Pomodoro; direita: card Lista de Tarefas) empilhado em 1 coluna no celular.
  * **Tela 3 (`#view-anotacoes`):** Card superior centralizado para digitar e adicionar nova anotação; abaixo, grid responsivo (`repeat(auto-fill, minmax(260px, 1fr))`) exibindo os cards individuais de anotações.
  * **Menu Inferior Padronizado (`#app-bottom-nav`):** Barra fixa na base das Telas 2 e 3 com os botões **Tarefas** e **Anotações** centralizados e o aviso *"Dados salvos localmente via localStorage"* alinhado à direita.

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
    ]
  }
  ```

---

## 4. Módulos JavaScript (`js/app.js`)
1. **`StorageModule`:** Lê e grava JSON com segurança no `localStorage` (`getUsuarios`, `saveUsuarios`, `getSessao`, `setSessao`, `getDadosUsuario`, `saveDadosUsuario`).
2. **`AuthModule`:** Gerencia login (por `usuario` ou `email`), cadastro local, redefinição direta de senha, alternância de visibilidade da senha e logout.
3. **`NavigationModule`:** Alterna entre as visões (`auth`, `tarefas` e `anotacoes`) e atualiza o destaque da aba ativa no menu inferior.
4. **`PomodoroModule`:** Controla o temporizador de 25 minutos (`1500` segundos), contagem regressiva, pausa, reinício e alerta visual ao zerar.
5. **`TasksModule`:** Renderiza, adiciona, marca/desmarca como concluída e exclui tarefas no `localStorage`.
6. **`NotesModule`:** Renderiza, adiciona, marca/desmarca o checkbox e exclui os cards de anotações no `localStorage`.

---

## 5. Estratégia de Testes
Abertura direta do `index.html` no navegador validando cadastro sem e-mail, login, redefinição de senha, ciclo do Pomodoro, CRUD de tarefas e anotações, persistência após `F5` e responsividade.