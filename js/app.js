/* ==========================================================================
   ORGANIZADOR DE ESTUDOS E TAREFAS ESCOLAR
   js/app.js — Lógica da Aplicação (Vanilla JS ES6+)
   Tarefa 2.2: StorageModule, AuthModule e NavigationModule
   Tarefa 3.2: PomodoroModule e TasksModule
   ========================================================================== */

'use strict';

/* ==========================================================================
   1. STORAGEMODULE
   Responsável por toda leitura e gravação de dados no localStorage
   ========================================================================== */
const StorageModule = (() => {
    const KEYS = {
        USUARIOS: 'organizador_usuarios',
        SESSAO:   'organizador_sessao',
        DADOS:    (id) => `organizador_dados_${id}`,
    };

    /** Lê e faz parse seguro de um item do localStorage. */
    function _get(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    /** Serializa e grava um valor no localStorage. */
    function _set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('[StorageModule] Erro ao gravar no localStorage:', e);
        }
    }

    // --- API pública ---

    /** Retorna o array de usuários cadastrados (ou [] se vazio). */
    function getUsuarios() {
        return _get(KEYS.USUARIOS) || [];
    }

    /** Persiste o array de usuários. */
    function saveUsuarios(usuarios) {
        _set(KEYS.USUARIOS, usuarios);
    }

    /** Retorna o objeto de sessão ativa (ou null). */
    function getSessao() {
        return _get(KEYS.SESSAO);
    }

    /** Define a sessão ativa (passar null para encerrar). */
    function setSessao(sessao) {
        _set(KEYS.SESSAO, sessao);
    }

    /**
     * Retorna os dados acadêmicos do usuário logado.
     * Estrutura padrão: { tarefas: [], anotacoes: [] }
     */
    function getDadosUsuario(id) {
        return _get(KEYS.DADOS(id)) || { tarefas: [], anotacoes: [] };
    }

    /** Persiste os dados acadêmicos do usuário. */
    function saveDadosUsuario(id, dados) {
        _set(KEYS.DADOS(id), dados);
    }

    return {
        getUsuarios,
        saveUsuarios,
        getSessao,
        setSessao,
        getDadosUsuario,
        saveDadosUsuario,
    };
})();


/* ==========================================================================
   2. AUTHMODULE
   Gerencia cadastro, login, visualização de senha,
   redefinição direta de senha e logout.
   ========================================================================== */
const AuthModule = (() => {

    // --- Referências ao DOM ---
    const elFeedback       = document.getElementById('auth-feedback');

    const formLogin        = document.getElementById('form-login');
    const inpLoginId       = document.getElementById('login-identificador');
    const inpLoginSenha    = document.getElementById('login-senha');

    const formRegister     = document.getElementById('form-register');
    const inpRegUsuario    = document.getElementById('reg-usuario');
    const inpRegEmail      = document.getElementById('reg-email');
    const inpRegSenha      = document.getElementById('reg-senha');

    const formReset        = document.getElementById('form-reset');
    const inpResetId       = document.getElementById('reset-identificador');
    const inpResetSenha    = document.getElementById('reset-nova-senha');

    // Links de navegação entre formulários
    const linkShowRegister      = document.getElementById('link-show-register');
    const linkForgotPassword    = document.getElementById('link-forgot-password');
    const linkBackLoginFromReg  = document.getElementById('link-back-login-from-reg');
    const linkBackLoginFromReset= document.getElementById('link-back-login-from-reset');

    // Botão de logout no cabeçalho
    const btnLogout = document.getElementById('btn-logout');

    // --- Funções internas ---

    /** Exibe uma mensagem de feedback (sucesso ou erro) no card de autenticação. */
    function _showFeedback(mensagem, tipo = 'error') {
        elFeedback.textContent = mensagem;
        elFeedback.className   = `feedback-msg feedback-${tipo}`;
        elFeedback.classList.remove('hidden');
    }

    /** Oculta a área de feedback. */
    function _hideFeedback() {
        elFeedback.classList.add('hidden');
        elFeedback.textContent = '';
        elFeedback.className   = 'feedback-msg hidden';
    }

    /**
     * Alterna a visibilidade de um campo de senha.
     * @param {string} targetId - ID do input de senha alvo.
     * @param {HTMLButtonElement} btn - Botão que disparou a ação.
     */
    function _togglePasswordVisibility(targetId, btn) {
        const input = document.getElementById(targetId);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type     = isHidden ? 'text' : 'password';
        btn.textContent = isHidden ? 'Ocultar' : 'Visualizar';
    }

    /** Limpa os campos de um formulário e oculta o feedback. */
    function _resetForm(form) {
        form.reset();
        _hideFeedback();
    }

    /** Mostra apenas o formulário indicado ('login' | 'register' | 'reset'). */
    function _showForm(which) {
        formLogin.classList.toggle('hidden',    which !== 'login');
        formRegister.classList.toggle('hidden', which !== 'register');
        formReset.classList.toggle('hidden',    which !== 'reset');
        _hideFeedback();
    }

    // --- Handlers de autenticação ---

    /** Processa o submit do formulário de login. */
    function _handleLogin(e) {
        e.preventDefault();
        _hideFeedback();

        const identificador = inpLoginId.value.trim();
        const senha         = inpLoginSenha.value;

        if (!identificador || !senha) {
            _showFeedback('Preencha o usuário/e-mail e a senha.', 'error');
            return;
        }

        const usuarios = StorageModule.getUsuarios();
        const encontrado = usuarios.find(
            (u) =>
                (u.usuario.toLowerCase() === identificador.toLowerCase() ||
                 (u.email && u.email.toLowerCase() === identificador.toLowerCase())) &&
                u.senha === senha
        );

        if (!encontrado) {
            _showFeedback('Usuário/e-mail ou senha incorretos. Tente novamente.', 'error');
            return;
        }

        // Sessão salva e troca para a tela principal
        StorageModule.setSessao({ id: encontrado.id, usuario: encontrado.usuario });
        _resetForm(formLogin);
        NavigationModule.goToApp(encontrado.usuario);
    }

    /** Processa o submit do formulário de cadastro. */
    function _handleRegister(e) {
        e.preventDefault();
        _hideFeedback();

        const usuario = inpRegUsuario.value.trim();
        const email   = inpRegEmail.value.trim();   // opcional
        const senha   = inpRegSenha.value;

        // Validações
        if (!usuario) {
            _showFeedback('O nome de usuário é obrigatório.', 'error');
            return;
        }
        if (!senha) {
            _showFeedback('A senha é obrigatória.', 'error');
            return;
        }

        const usuarios = StorageModule.getUsuarios();

        // Usuário duplicado
        const duplicado = usuarios.some(
            (u) => u.usuario.toLowerCase() === usuario.toLowerCase()
        );
        if (duplicado) {
            _showFeedback(`O usuário "${usuario}" já está em uso. Escolha outro.`, 'error');
            return;
        }

        // Cria o novo registro
        const novo = {
            id:      Date.now(),
            usuario: usuario,
            email:   email || '',
            senha:   senha,
        };

        usuarios.push(novo);
        StorageModule.saveUsuarios(usuarios);

        // Inicia sessão imediatamente
        StorageModule.setSessao({ id: novo.id, usuario: novo.usuario });
        _resetForm(formRegister);
        NavigationModule.goToApp(novo.usuario);
    }

    /** Processa o submit do formulário de redefinição de senha. */
    function _handleReset(e) {
        e.preventDefault();
        _hideFeedback();

        const identificador = inpResetId.value.trim();
        const novaSenha     = inpResetSenha.value;

        if (!identificador) {
            _showFeedback('Informe o usuário ou e-mail cadastrado.', 'error');
            return;
        }
        if (!novaSenha) {
            _showFeedback('A nova senha não pode estar em branco.', 'error');
            return;
        }

        const usuarios = StorageModule.getUsuarios();
        const idx = usuarios.findIndex(
            (u) =>
                u.usuario.toLowerCase() === identificador.toLowerCase() ||
                (u.email && u.email.toLowerCase() === identificador.toLowerCase())
        );

        if (idx === -1) {
            _showFeedback('Nenhum cadastro encontrado com esse usuário ou e-mail.', 'error');
            return;
        }

        // Atualiza a senha
        usuarios[idx].senha = novaSenha;
        StorageModule.saveUsuarios(usuarios);

        _resetForm(formReset);
        _showForm('login');
        _showFeedback('Senha redefinida com sucesso! Faça seu login.', 'success');
    }

    /** Encerra a sessão e retorna à tela de autenticação. */
    function _handleLogout() {
        StorageModule.setSessao(null);
        NavigationModule.goToAuth();
    }

    // --- Inicialização ---

    function init() {
        // Submits dos formulários
        formLogin.addEventListener('submit', _handleLogin);
        formRegister.addEventListener('submit', _handleRegister);
        formReset.addEventListener('submit', _handleReset);

        // Navegação entre formulários
        linkShowRegister.addEventListener('click', () => {
            _resetForm(formLogin);
            _showForm('register');
        });
        linkForgotPassword.addEventListener('click', () => {
            _resetForm(formLogin);
            _showForm('reset');
        });
        linkBackLoginFromReg.addEventListener('click', () => {
            _resetForm(formRegister);
            _showForm('login');
        });
        linkBackLoginFromReset.addEventListener('click', () => {
            _resetForm(formReset);
            _showForm('login');
        });

        // Botões "Visualizar / Ocultar" senha (delegação via data-target)
        document.querySelectorAll('.btn-toggle-pass').forEach((btn) => {
            btn.addEventListener('click', () => {
                _togglePasswordVisibility(btn.dataset.target, btn);
            });
        });

        // Logout
        btnLogout.addEventListener('click', _handleLogout);
    }

    return { init };
})();


/* ==========================================================================
   3. NAVIGATIONMODULE
   Alterna entre as visões (auth, tarefas e anotações) e gerencia
   o cabeçalho, o menu inferior e o destaque da aba ativa.
   ========================================================================== */
const NavigationModule = (() => {

    // Visões e elementos de layout
    const viewAuth     = document.getElementById('view-auth');
    const viewTarefas  = document.getElementById('view-tarefas');
    const viewAnotacoes= document.getElementById('view-anotacoes');

    const appHeader    = document.getElementById('app-header');
    const appBottomNav = document.getElementById('app-bottom-nav');
    const headerUser   = document.getElementById('header-username');

    const navTabs      = document.querySelectorAll('.nav-tab');

    /** Oculta todas as visões de conteúdo. */
    function _hideAllViews() {
        viewAuth.classList.add('hidden');
        viewTarefas.classList.add('hidden');
        viewAnotacoes.classList.add('hidden');
    }

    /** Atualiza a classe `.active` nas abas do menu inferior. */
    function _setActiveTab(viewName) {
        navTabs.forEach((tab) => {
            tab.classList.toggle('active', tab.dataset.view === viewName);
        });
    }

    /**
     * Exibe a tela solicitada.
     * @param {'auth'|'tarefas'|'anotacoes'} viewName
     */
    function showView(viewName) {
        _hideAllViews();

        if (viewName === 'auth') {
            viewAuth.classList.remove('hidden');
            appHeader.classList.add('hidden');
            appBottomNav.classList.add('hidden');
            return;
        }

        // Telas autenticadas (tarefas | anotações)
        appHeader.classList.remove('hidden');
        appBottomNav.classList.remove('hidden');

        if (viewName === 'tarefas') {
            viewTarefas.classList.remove('hidden');
            // Renderiza as tarefas do usuário atual ao exibir a tela
            if (typeof TasksModule !== 'undefined') TasksModule.render();
        } else if (viewName === 'anotacoes') {
            viewAnotacoes.classList.remove('hidden');
            // Renderiza as anotações do usuário atual ao exibir a tela
            if (typeof NotesModule !== 'undefined') NotesModule.render();
        }

        _setActiveTab(viewName);
    }

    /**
     * Leva o usuário para a tela principal da aplicação após login/cadastro.
     * @param {string} nomeUsuario - Nome do estudante para exibir no cabeçalho.
     */
    function goToApp(nomeUsuario) {
        headerUser.textContent = `Olá, ${nomeUsuario}`;
        showView('tarefas');
    }

    /** Retorna à tela de autenticação (logout). */
    function goToAuth() {
        showView('auth');
    }

    /** Inicializa os listeners das abas do menu inferior. */
    function init() {
        navTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                showView(tab.dataset.view);
            });
        });
    }

    return { init, showView, goToApp, goToAuth };
})();


/* ==========================================================================
   4. POMODOROMODULE
   Controla o temporizador de 25 minutos: contagem regressiva, pausa,
   reinício e alerta visual ao zerar.
   ========================================================================== */
const PomodoroModule = (() => {

    const TOTAL_SEGUNDOS = 25 * 60; // 1500 s = 25:00

    let _segundosRestantes = TOTAL_SEGUNDOS;
    let _intervalo         = null;
    let _rodando           = false;

    // Referências ao DOM
    const elDisplay   = document.getElementById('pomodoro-display');
    const elAlert     = document.getElementById('pomodoro-alert');
    const btnStart    = document.getElementById('btn-pomodoro-start');
    const btnPause    = document.getElementById('btn-pomodoro-pause');
    const btnReset    = document.getElementById('btn-pomodoro-reset');

    /** Formata segundos totais em "MM:SS". */
    function _formatar(seg) {
        const m = Math.floor(seg / 60).toString().padStart(2, '0');
        const s = (seg % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    /** Atualiza o visor com o tempo atual. */
    function _atualizarDisplay() {
        elDisplay.textContent = _formatar(_segundosRestantes);
    }

    /** Aplica o estado visual de "concluído" ao visor. */
    function _marcarConcluido() {
        elDisplay.classList.add('pomodoro-done');
        elAlert.classList.remove('hidden');
    }

    /** Remove o estado visual de "concluído". */
    function _limparConcluido() {
        elDisplay.classList.remove('pomodoro-done');
        elAlert.classList.add('hidden');
    }

    /** Atualiza os estados disabled dos botões. */
    function _atualizarBotoes() {
        btnStart.disabled = _rodando;
        btnPause.disabled = !_rodando;
    }

    /** Para o intervalo sem alterar estado de _rodando. */
    function _pararIntervalo() {
        clearInterval(_intervalo);
        _intervalo = null;
    }

    /** Tick do cronômetro: decrementa 1 segundo por ciclo. */
    function _tick() {
        if (_segundosRestantes <= 0) {
            _pararIntervalo();
            _rodando = false;
            _atualizarBotoes();
            _marcarConcluido();
            return;
        }
        _segundosRestantes -= 1;
        _atualizarDisplay();
    }

    /** Inicia ou retoma a contagem. */
    function _iniciar() {
        if (_rodando) return;
        // Não reinicia se já zerou — usuário deve usar REINICIAR
        if (_segundosRestantes <= 0) return;
        _limparConcluido();
        _rodando = true;
        _atualizarBotoes();
        _intervalo = setInterval(_tick, 1000);
    }

    /** Pausa a contagem (congela o visor). */
    function _pausar() {
        if (!_rodando) return;
        _pararIntervalo();
        _rodando = false;
        _atualizarBotoes();
    }

    /** Reinicia: para a contagem e volta para 25:00. */
    function _reiniciar() {
        _pararIntervalo();
        _rodando = false;
        _segundosRestantes = TOTAL_SEGUNDOS;
        _limparConcluido();
        _atualizarDisplay();
        _atualizarBotoes();
    }

    function init() {
        btnStart.addEventListener('click', _iniciar);
        btnPause.addEventListener('click', _pausar);
        btnReset.addEventListener('click', _reiniciar);
        // Estado inicial
        _atualizarDisplay();
        _atualizarBotoes();
    }

    return { init };
})();


/* ==========================================================================
   5. TASKSMODULE
   Renderiza, adiciona, alterna conclusão e exclui tarefas,
   vinculando cada operação ao localStorage via StorageModule.
   ========================================================================== */
const TasksModule = (() => {

    const elTaskInput  = document.getElementById('task-input');
    const btnAddTask   = document.getElementById('btn-add-task');
    const elTaskList   = document.getElementById('task-list');
    const elTaskEmpty  = document.getElementById('task-empty');

    /** Retorna o id do usuário da sessão ativa. */
    function _getUserId() {
        const sessao = StorageModule.getSessao();
        return sessao ? sessao.id : null;
    }

    /** Lê a lista de tarefas do usuário atual do localStorage. */
    function _getTarefas() {
        const id = _getUserId();
        if (!id) return [];
        const dados = StorageModule.getDadosUsuario(id);
        return dados.tarefas || [];
    }

    /** Persiste o array de tarefas do usuário atual. */
    function _saveTarefas(tarefas) {
        const id = _getUserId();
        if (!id) return;
        const dados = StorageModule.getDadosUsuario(id);
        dados.tarefas = tarefas;
        StorageModule.saveDadosUsuario(id, dados);
    }

    /**
     * Cria o elemento <li> de uma tarefa.
     * @param {{ id: number, texto: string, concluida: boolean }} tarefa
     */
    function _criarItemDOM(tarefa) {
        const li = document.createElement('li');
        li.className = `task-item${tarefa.concluida ? ' done' : ''}`;
        li.dataset.id = tarefa.id;

        // Círculo de status (pêssego ao concluir)
        const checkBtn = document.createElement('span');
        checkBtn.className = 'task-check';
        checkBtn.setAttribute('role', 'checkbox');
        checkBtn.setAttribute('aria-checked', String(tarefa.concluida));
        checkBtn.setAttribute('aria-label', 'Marcar como concluída');
        checkBtn.setAttribute('tabindex', '0');

        // Ícone SVG de check (visível apenas quando concluída)
        checkBtn.innerHTML = `
            <svg class="task-check-icon" viewBox="0 0 12 12" aria-hidden="true">
                <polyline points="1.5,6 4.5,9 10.5,3"></polyline>
            </svg>`;

        // Texto da tarefa
        const texto = document.createElement('span');
        texto.className = 'task-text';
        texto.textContent = tarefa.texto;

        // Botão de excluir (lixeira vermelha)
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'task-delete';
        delBtn.setAttribute('aria-label', `Excluir tarefa: ${tarefa.texto}`);
        delBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>`;

        li.appendChild(checkBtn);
        li.appendChild(texto);
        li.appendChild(delBtn);

        // Clique no círculo ou no texto → alterna conclusão
        const toggleConcluida = () => _toggleTarefa(tarefa.id);
        checkBtn.addEventListener('click', toggleConcluida);
        checkBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleConcluida(); }
        });
        texto.addEventListener('click', toggleConcluida);

        // Clique na lixeira → exclui
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            _excluirTarefa(tarefa.id);
        });

        return li;
    }

    /** Renderiza toda a lista de tarefas do zero. */
    function _render() {
        const tarefas = _getTarefas();
        elTaskList.innerHTML = '';

        if (tarefas.length === 0) {
            elTaskEmpty.classList.remove('hidden');
            return;
        }

        elTaskEmpty.classList.add('hidden');
        tarefas.forEach((t) => elTaskList.appendChild(_criarItemDOM(t)));
    }

    /** Adiciona uma nova tarefa à lista e ao localStorage. */
    function _adicionarTarefa() {
        const texto = elTaskInput.value.trim();
        if (!texto) return;

        const tarefas = _getTarefas();
        tarefas.push({ id: Date.now(), texto: texto, concluida: false });
        _saveTarefas(tarefas);

        elTaskInput.value = '';
        elTaskInput.focus();
        _render();
    }

    /** Alterna o status de conclusão de uma tarefa pelo id. */
    function _toggleTarefa(id) {
        const tarefas = _getTarefas();
        const idx = tarefas.findIndex((t) => t.id === id);
        if (idx === -1) return;
        tarefas[idx].concluida = !tarefas[idx].concluida;
        _saveTarefas(tarefas);
        _render();
    }

    /** Remove uma tarefa pelo id. */
    function _excluirTarefa(id) {
        const tarefas = _getTarefas().filter((t) => t.id !== id);
        _saveTarefas(tarefas);
        _render();
    }

    function init() {
        btnAddTask.addEventListener('click', _adicionarTarefa);

        // Adicionar com Enter no campo de texto
        elTaskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') _adicionarTarefa();
        });
    }

    /** Recarrega a lista (chamado pelo NavigationModule ao exibir a Tela 2). */
    function render() {
        _render();
    }

    return { init, render };
})();


/* ==========================================================================
   6. NOTESMODULE
   Renderiza, adiciona, alterna checkbox de revisão e exclui cards de
   anotações, vinculando cada operação ao localStorage via StorageModule.
   ========================================================================== */
const NotesModule = (() => {

    const elNoteInput  = document.getElementById('note-input');
    const btnAddNote   = document.getElementById('btn-add-note');
    const elNotesGrid  = document.getElementById('notes-grid');
    const elNotesEmpty = document.getElementById('notes-empty');

    /** Retorna o id do usuário da sessão ativa. */
    function _getUserId() {
        const sessao = StorageModule.getSessao();
        return sessao ? sessao.id : null;
    }

    /** Lê a lista de anotações do usuário atual do localStorage. */
    function _getAnotacoes() {
        const id = _getUserId();
        if (!id) return [];
        const dados = StorageModule.getDadosUsuario(id);
        return dados.anotacoes || [];
    }

    /** Persiste o array de anotações do usuário atual. */
    function _saveAnotacoes(anotacoes) {
        const id = _getUserId();
        if (!id) return;
        const dados = StorageModule.getDadosUsuario(id);
        dados.anotacoes = anotacoes;
        StorageModule.saveDadosUsuario(id, dados);
    }

    /**
     * Cria o elemento .note-card para uma anotação.
     * @param {{ id: number, texto: string, concluida: boolean }} anotacao
     */
    function _criarCardDOM(anotacao) {
        const card = document.createElement('article');
        card.className = `note-card${anotacao.concluida ? ' done' : ''}`;
        card.dataset.id = anotacao.id;

        // Texto da anotação
        const texto = document.createElement('p');
        texto.className = 'note-text';
        texto.textContent = anotacao.texto;

        // Rodapé: checkbox (esquerda) + lixeira (direita)
        const footer = document.createElement('div');
        footer.className = 'note-footer';

        // Label + checkbox de revisão
        const checkLabel = document.createElement('label');
        checkLabel.className = 'note-check-label';

        const checkbox = document.createElement('input');
        checkbox.type    = 'checkbox';
        checkbox.checked = anotacao.concluida;
        checkbox.setAttribute('aria-label', 'Marcar como revisada');

        const checkSpan = document.createElement('span');
        checkSpan.textContent = anotacao.concluida ? 'Revisada' : 'Marcar revisada';

        checkLabel.appendChild(checkbox);
        checkLabel.appendChild(checkSpan);

        // Botão de excluir (lixeira vermelha)
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'note-delete';
        delBtn.setAttribute('aria-label', 'Excluir anotação');
        delBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>`;

        footer.appendChild(checkLabel);
        footer.appendChild(delBtn);

        card.appendChild(texto);
        card.appendChild(footer);

        // Alterna estado de revisão ao mudar o checkbox
        checkbox.addEventListener('change', () => {
            _toggleAnotacao(anotacao.id);
        });

        // Exclui ao clicar na lixeira
        delBtn.addEventListener('click', () => {
            _excluirAnotacao(anotacao.id);
        });

        return card;
    }

    /** Renderiza toda a grade de anotações do zero. */
    function _render() {
        const anotacoes = _getAnotacoes();
        elNotesGrid.innerHTML = '';

        if (anotacoes.length === 0) {
            elNotesEmpty.classList.remove('hidden');
            return;
        }

        elNotesEmpty.classList.add('hidden');
        // Exibe as mais recentes primeiro
        [...anotacoes].reverse().forEach((a) => {
            elNotesGrid.appendChild(_criarCardDOM(a));
        });
    }

    /** Adiciona uma nova anotação. */
    function _adicionarAnotacao() {
        const texto = elNoteInput.value.trim();
        if (!texto) return;

        const anotacoes = _getAnotacoes();
        anotacoes.push({ id: Date.now(), texto: texto, concluida: false });
        _saveAnotacoes(anotacoes);

        elNoteInput.value = '';
        elNoteInput.focus();
        _render();
    }

    /** Alterna o estado de revisão de uma anotação pelo id. */
    function _toggleAnotacao(id) {
        const anotacoes = _getAnotacoes();
        const idx = anotacoes.findIndex((a) => a.id === id);
        if (idx === -1) return;
        anotacoes[idx].concluida = !anotacoes[idx].concluida;
        _saveAnotacoes(anotacoes);
        _render();
    }

    /** Remove uma anotação pelo id. */
    function _excluirAnotacao(id) {
        const anotacoes = _getAnotacoes().filter((a) => a.id !== id);
        _saveAnotacoes(anotacoes);
        _render();
    }

    function init() {
        btnAddNote.addEventListener('click', _adicionarAnotacao);

        // Adicionar com Ctrl+Enter no textarea
        elNoteInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) _adicionarAnotacao();
        });
    }

    /** Recarrega a grade (chamado pelo NavigationModule ao exibir a Tela 3). */
    function render() {
        _render();
    }

    return { init, render };
})();


/* ==========================================================================
   7. INICIALIZAÇÃO DA APLICAÇÃO
   Verifica sessão ativa no localStorage e decide qual tela exibir.
   ========================================================================== */
(function initApp() {
    // Registra os listeners de cada módulo
    NavigationModule.init();
    AuthModule.init();
    PomodoroModule.init();
    TasksModule.init();
    NotesModule.init();

    // Verifica se há uma sessão ativa salva
    const sessao = StorageModule.getSessao();
    if (sessao && sessao.usuario) {
        // Usuário já estava logado → vai direto para a tela de tarefas
        NavigationModule.goToApp(sessao.usuario);
    } else {
        // Sem sessão → exibe a tela de autenticação
        NavigationModule.goToAuth();
    }
})();
