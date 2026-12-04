/* ==========================================================================
   ORGANIZADOR DE ESTUDOS E TAREFAS ESCOLAR
   js/app.js — Lógica da Aplicação (Vanilla JS ES6+ / ES Module) — Versão 2.0
   Persistência em Nuvem: Firebase Firestore via CDN
   Módulos: StorageModule, AuthModule, NavigationModule, PomodoroModule,
            TasksModule, HistoryModule e NotesModule
   ========================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyCwUFEUXA3fn_A_CK-3sb8DOHcxyHsdFA0",
    authDomain: "organizador-estudos-6de20.firebaseapp.com",
    projectId: "organizador-estudos-6de20",
    storageBucket: "organizador-estudos-6de20.firebasestorage.app",
    messagingSenderId: "481418082915",
    appId: "1:481418082915:web:c6e2830ce3b0b733685656"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

/** Exibe um toast discreto na tela para feedbacks de sincronização e ações. */
const showToast = (() => {
    let _timer = null;
    return function (mensagem, tipo = 'success') {
        const elToast = document.getElementById('app-toast');
        if (!elToast) return;
        clearTimeout(_timer);
        elToast.textContent = mensagem;
        elToast.className = `app-toast toast-${tipo}`;
        elToast.classList.remove('hidden');
        _timer = setTimeout(() => {
            elToast.classList.add('hidden');
        }, 3500);
    };
})();

/* ==========================================================================
   1. STORAGEMODULE
   Camada de persistência na nuvem (Firebase Firestore) para usuários,
   tarefas, anotações, histórico de estudos e estado do Pomodoro.
   ========================================================================== */
const StorageModule = (() => {
    const COLLECTIONS = {
        USUARIOS: 'usuarios',
        DADOS:    'dados_usuarios',
    };
    const SESSION_KEY = 'organizador_sessao';

    let _dadosCache = {};

    function _normalizarDados(raw) {
        const obj = raw || {};
        return {
            tarefas:          Array.isArray(obj.tarefas) ? obj.tarefas : [],
            anotacoes:        Array.isArray(obj.anotacoes) ? obj.anotacoes : [],
            historicoEstudos: Array.isArray(obj.historicoEstudos) ? obj.historicoEstudos : [],
            pomodoro:         obj.pomodoro || null,
        };
    }

    // --- Sessão local do navegador (identifica o usuário logado no F5) ---

    /** Retorna o objeto de sessão ativa (ou null). */
    function getSessao() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    /** Retorna o ID do usuário autenticado na sessão atual (ou null). */
    function getCurrentUserId() {
        const sessao = getSessao();
        return sessao && sessao.id ? String(sessao.id) : null;
    }

    /** Define a sessão ativa (passar null para encerrar). */
    function setSessao(sessao) {
        try {
            if (sessao) {
                localStorage.setItem(SESSION_KEY, JSON.stringify(sessao));
            } else {
                localStorage.removeItem(SESSION_KEY);
            }
        } catch (e) {
            console.error('[StorageModule] Erro ao atualizar sessão:', e);
        }
    }

    /** Limpa o cache em memória (chamado no logout). */
    function clearCache() {
        _dadosCache = {};
    }

    // --- Operações no Cloud Firestore ---

    /** Retorna a lista de usuários cadastrados na coleção `usuarios`. */
    async function getUsuarios() {
        const snap = await getDocs(collection(db, COLLECTIONS.USUARIOS));
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }

    /** Localiza um usuário por nome de usuário ou e-mail (case-insensitive). */
    async function findUsuarioPorIdentificador(identificador) {
        const alvo = identificador.trim().toLowerCase();
        if (!alvo) return null;
        const usuarios = await getUsuarios();
        return usuarios.find(
            (u) =>
                (u.usuario && u.usuario.toLowerCase() === alvo) ||
                (u.email && u.email.toLowerCase() === alvo)
        ) || null;
    }

    /** Cria um novo usuário na coleção `usuarios` e inicializa seus dados na nuvem. */
    async function createUsuario({ usuario, email, senha }) {
        const id = String(Date.now());
        const novo = {
            id:      id,
            usuario: usuario,
            email:   email || '',
            senha:   senha,
        };

        await setDoc(doc(db, COLLECTIONS.USUARIOS, id), novo);

        const dadosIniciais = _normalizarDados(null);
        await setDoc(doc(db, COLLECTIONS.DADOS, id), dadosIniciais);
        _dadosCache[id] = dadosIniciais;

        return novo;
    }

    /** Atualiza a senha do usuário diretamente no documento do Firestore. */
    async function updateUsuarioSenha(id, novaSenha) {
        await updateDoc(doc(db, COLLECTIONS.USUARIOS, String(id)), { senha: novaSenha });
    }

    /**
     * Retorna os dados acadêmicos do usuário logado diretamente do Firestore.
     * Utiliza cache em memória quando `forceRefresh` é false.
     */
    async function getDadosUsuario(id, forceRefresh = false) {
        const key = String(id);
        if (!forceRefresh && _dadosCache[key]) {
            return _dadosCache[key];
        }

        const snap = await getDoc(doc(db, COLLECTIONS.DADOS, key));
        const normalizados = _normalizarDados(snap.exists() ? snap.data() : null);
        _dadosCache[key] = normalizados;
        return normalizados;
    }

    /** Atualiza apenas um campo específico do documento de dados no Firestore. */
    async function updateCampoUsuario(id, campo, valor) {
        const key = String(id);
        if (!_dadosCache[key]) {
            _dadosCache[key] = _normalizarDados(null);
        }
        _dadosCache[key][campo] = valor;

        await setDoc(
            doc(db, COLLECTIONS.DADOS, key),
            { [campo]: valor },
            { merge: true }
        );
    }

    /** Persiste o objeto completo de dados acadêmicos do usuário no Firestore. */
    async function saveDadosUsuario(id, dados) {
        const key = String(id);
        const normalizados = _normalizarDados(dados);
        _dadosCache[key] = normalizados;
        await setDoc(doc(db, COLLECTIONS.DADOS, key), normalizados, { merge: true });
    }

    return {
        getSessao,
        getCurrentUserId,
        setSessao,
        clearCache,
        getUsuarios,
        findUsuarioPorIdentificador,
        createUsuario,
        updateUsuarioSenha,
        getDadosUsuario,
        updateCampoUsuario,
        saveDadosUsuario,
    };
})();


/* ==========================================================================
   2. AUTHMODULE
   Gerencia cadastro, login, visualização de senha,
   redefinição direta de senha e logout integrados ao Firestore.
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

    // Links e botões de navegação entre formulários
    const linkShowRegister        = document.getElementById('link-show-register');
    const btnFirstAccessRegister  = document.getElementById('btn-first-access-register');
    const linkForgotPassword      = document.getElementById('link-forgot-password');
    const linkBackLoginFromReg    = document.getElementById('link-back-login-from-reg');
    const linkBackLoginFromReset  = document.getElementById('link-back-login-from-reset');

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

    /** Controla estado de carregamento do botão de envio de um formulário. */
    function _setSubmitting(form, isLoading, loadingText) {
        const btn = form.querySelector('button[type="submit"]');
        if (!btn) return;
        if (isLoading) {
            btn.dataset.originalText = btn.textContent;
            btn.textContent = loadingText;
            btn.disabled = true;
        } else {
            if (btn.dataset.originalText) {
                btn.textContent = btn.dataset.originalText;
            }
            btn.disabled = false;
        }
    }

    // --- Handlers de autenticação ---

    /** Processa o submit do formulário de login consultando o Firestore. */
    async function _handleLogin(e) {
        e.preventDefault();
        _hideFeedback();

        const identificador = inpLoginId.value.trim();
        const senha         = inpLoginSenha.value;

        if (!identificador || !senha) {
            _showFeedback('Preencha o usuário/e-mail e a senha.', 'error');
            return;
        }

        _setSubmitting(formLogin, true, 'CONECTANDO...');
        try {
            const contaExistente = await StorageModule.findUsuarioPorIdentificador(identificador);

            if (!contaExistente) {
                _showFeedback(
                    'Conta não encontrada. Se este é o seu primeiro acesso, clique em Criar Minha Conta Agora.',
                    'error'
                );
                return;
            }

            if (contaExistente.senha !== senha) {
                _showFeedback('Usuário/e-mail ou senha incorretos. Tente novamente.', 'error');
                return;
            }

            // Salva sessão local e carrega os dados da nuvem
            StorageModule.setSessao({ id: contaExistente.id, usuario: contaExistente.usuario });
            _resetForm(formLogin);
            await NavigationModule.goToApp(contaExistente.usuario);
        } catch (err) {
            console.error('[AuthModule] Erro ao autenticar:', err);
            _showFeedback('Erro ao conectar com a nuvem. Verifique sua internet e tente novamente.', 'error');
        } finally {
            _setSubmitting(formLogin, false);
        }
    }

    /** Processa o submit do formulário de cadastro criando documento no Firestore. */
    async function _handleRegister(e) {
        e.preventDefault();
        _hideFeedback();

        const usuario = inpRegUsuario.value.trim();
        const email   = inpRegEmail.value.trim();   // opcional
        const senha   = inpRegSenha.value;

        if (!usuario) {
            _showFeedback('O nome de usuário é obrigatório.', 'error');
            return;
        }
        if (!senha) {
            _showFeedback('A senha é obrigatória.', 'error');
            return;
        }

        _setSubmitting(formRegister, true, 'CADASTRANDO...');
        try {
            const usuarios = await StorageModule.getUsuarios();
            const duplicado = usuarios.some(
                (u) => u.usuario && u.usuario.toLowerCase() === usuario.toLowerCase()
            );

            if (duplicado) {
                _showFeedback(`O usuário "${usuario}" já está em uso. Escolha outro.`, 'error');
                return;
            }

            const novo = await StorageModule.createUsuario({ usuario, email, senha });

            StorageModule.setSessao({ id: novo.id, usuario: novo.usuario });
            _resetForm(formRegister);
            await NavigationModule.goToApp(novo.usuario);
        } catch (err) {
            console.error('[AuthModule] Erro ao cadastrar:', err);
            _showFeedback('Erro ao criar conta na nuvem. Tente novamente em instantes.', 'error');
        } finally {
            _setSubmitting(formRegister, false);
        }
    }

    /** Processa o submit do formulário de redefinição de senha no Firestore. */
    async function _handleReset(e) {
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

        _setSubmitting(formReset, true, 'SALVANDO...');
        try {
            const conta = await StorageModule.findUsuarioPorIdentificador(identificador);
            if (!conta) {
                _showFeedback('Nenhum cadastro encontrado com esse usuário ou e-mail.', 'error');
                return;
            }

            await StorageModule.updateUsuarioSenha(conta.id, novaSenha);

            _resetForm(formReset);
            _showForm('login');
            _showFeedback('Senha redefinida com sucesso na nuvem! Faça seu login.', 'success');
        } catch (err) {
            console.error('[AuthModule] Erro ao redefinir senha:', err);
            _showFeedback('Erro ao atualizar senha na nuvem. Tente novamente.', 'error');
        } finally {
            _setSubmitting(formReset, false);
        }
    }

    /** Encerra a sessão local e retorna à tela de autenticação. */
    function _handleLogout() {
        PomodoroModule.stopLoop();
        StorageModule.clearCache();
        StorageModule.setSessao(null);
        NavigationModule.goToAuth();
    }

    // --- Inicialização ---

    function init() {
        formLogin.addEventListener('submit', _handleLogin);
        formRegister.addEventListener('submit', _handleRegister);
        formReset.addEventListener('submit', _handleReset);

        const abrirCadastro = () => {
            _resetForm(formLogin);
            _showForm('register');
        };
        linkShowRegister.addEventListener('click', abrirCadastro);
        if (btnFirstAccessRegister) {
            btnFirstAccessRegister.addEventListener('click', abrirCadastro);
        }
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

        document.querySelectorAll('.btn-toggle-pass').forEach((btn) => {
            btn.addEventListener('click', () => {
                _togglePasswordVisibility(btn.dataset.target, btn);
            });
        });

        btnLogout.addEventListener('click', _handleLogout);
    }

    return { init };
})();


/* ==========================================================================
   3. NAVIGATIONMODULE
   Alterna entre as visões (auth, tarefas e anotações) e gerencia
   o cabeçalho, o menu inferior e a sincronização com o Firestore.
   ========================================================================== */
const NavigationModule = (() => {

    const viewAuth     = document.getElementById('view-auth');
    const viewTarefas  = document.getElementById('view-tarefas');
    const viewAnotacoes= document.getElementById('view-anotacoes');

    const appHeader    = document.getElementById('app-header');
    const appBottomNav = document.getElementById('app-bottom-nav');
    const headerUser   = document.getElementById('header-username');

    const navTabs      = document.querySelectorAll('.nav-tab');

    function _hideAllViews() {
        viewAuth.classList.add('hidden');
        viewTarefas.classList.add('hidden');
        viewAnotacoes.classList.add('hidden');
    }

    function _setActiveTab(viewName) {
        navTabs.forEach((tab) => {
            tab.classList.toggle('active', tab.dataset.view === viewName);
        });
    }

    /**
     * Exibe a tela solicitada carregando os dados sincronizados.
     * @param {'auth'|'tarefas'|'anotacoes'} viewName
     */
    async function showView(viewName) {
        _hideAllViews();

        if (viewName === 'auth') {
            viewAuth.classList.remove('hidden');
            appHeader.classList.add('hidden');
            appBottomNav.classList.add('hidden');
            return;
        }

        appHeader.classList.remove('hidden');
        appBottomNav.classList.remove('hidden');
        _setActiveTab(viewName);

        const id = StorageModule.getCurrentUserId();
        if (id) {
            try {
                await StorageModule.getDadosUsuario(id, true);
            } catch (err) {
                console.error('[NavigationModule] Erro ao sincronizar dados:', err);
                showToast('Não foi possível sincronizar com a nuvem.', 'error');
            }
        }

        if (viewName === 'tarefas') {
            viewTarefas.classList.remove('hidden');
            await TasksModule.render();
            await HistoryModule.render();
        } else if (viewName === 'anotacoes') {
            viewAnotacoes.classList.remove('hidden');
            await NotesModule.render();
        }
    }

    /**
     * Leva o usuário para a tela principal da aplicação após login/cadastro.
     * @param {string} nomeUsuario - Nome do estudante para exibir no cabeçalho.
     */
    async function goToApp(nomeUsuario) {
        headerUser.textContent = `Olá, ${nomeUsuario}`;
        const id = StorageModule.getCurrentUserId();
        if (id) {
            try {
                await StorageModule.getDadosUsuario(id, true);
            } catch (err) {
                console.error('[NavigationModule] Erro ao carregar dados do Firestore:', err);
                showToast('Erro ao carregar dados da nuvem.', 'error');
            }
        }
        await PomodoroModule.restore();
        await showView('tarefas');
    }

    /** Retorna à tela de autenticação (logout). */
    function goToAuth() {
        showView('auth');
    }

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
   Controla o temporizador de 25 minutos baseado em timestamp real:
   persiste estado no Firestore, recalcula via visibilitychange e
   restaura sessões em andamento após F5 ou troca de dispositivo.
   ========================================================================== */
const PomodoroModule = (() => {

    const TOTAL_SEGUNDOS = 25 * 60; // 1500 s = 25:00

    let _segundosRestantes    = TOTAL_SEGUNDOS;
    let _intervalo            = null;
    let _rodando              = false;
    let _concluindo           = false;
    let _inicioTimestamp      = null;
    let _fimPrevistoTimestamp = null;
    let _cicloInicioTimestamp = null;

    const elDisplay   = document.getElementById('pomodoro-display');
    const elAlert     = document.getElementById('pomodoro-alert');
    const btnStart    = document.getElementById('btn-pomodoro-start');
    const btnPause    = document.getElementById('btn-pomodoro-pause');
    const btnReset    = document.getElementById('btn-pomodoro-reset');

    function _formatar(seg) {
        const m = Math.floor(seg / 60).toString().padStart(2, '0');
        const s = (seg % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function _formatarData(ts) {
        const d = new Date(ts);
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }

    function _formatarHora(ts) {
        const d = new Date(ts);
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    function _atualizarDisplay() {
        elDisplay.textContent = _formatar(_segundosRestantes);
    }

    function _marcarConcluido() {
        elDisplay.classList.add('pomodoro-done');
        elAlert.classList.remove('hidden');
    }

    function _limparConcluido() {
        elDisplay.classList.remove('pomodoro-done');
        elAlert.classList.add('hidden');
    }

    function _atualizarBotoes() {
        btnStart.disabled = _rodando || _segundosRestantes <= 0;
        btnPause.disabled = !_rodando;
    }

    function _pararIntervalo() {
        clearInterval(_intervalo);
        _intervalo = null;
    }

    /** Salva o estado atual do Pomodoro no Firestore do usuário logado. */
    async function _salvarEstado() {
        const id = StorageModule.getCurrentUserId();
        if (!id) return;
        try {
            await StorageModule.updateCampoUsuario(id, 'pomodoro', {
                rodando:              _rodando,
                segundosRestantes:    _segundosRestantes,
                inicioTimestamp:      _inicioTimestamp,
                fimPrevistoTimestamp: _fimPrevistoTimestamp,
                cicloInicioTimestamp: _cicloInicioTimestamp,
            });
        } catch (err) {
            console.error('[PomodoroModule] Erro ao salvar estado na nuvem:', err);
            showToast('Erro ao sincronizar Pomodoro na nuvem.', 'error');
        }
    }

    /** Conclui o ciclo Pomodoro, registra no histórico e atualiza o Firestore. */
    async function _concluirCiclo(fimTs) {
        if (_concluindo) return;
        _concluindo = true;

        try {
            _pararIntervalo();
            _rodando = false;
            _segundosRestantes = 0;

            const fimReal   = fimTs || Date.now();
            const inicioRef = _cicloInicioTimestamp || _inicioTimestamp || (fimReal - TOTAL_SEGUNDOS * 1000);
            const duracaoMinutos = Math.max(1, Math.round(TOTAL_SEGUNDOS / 60));

            _inicioTimestamp      = null;
            _fimPrevistoTimestamp = null;
            _cicloInicioTimestamp = null;

            _atualizarDisplay();
            _atualizarBotoes();
            _marcarConcluido();

            await HistoryModule.addSession({
                id:             fimReal,
                data:           _formatarData(fimReal),
                horaInicio:     _formatarHora(inicioRef),
                horaFim:        _formatarHora(fimReal),
                duracaoMinutos: duracaoMinutos,
            });
            await _salvarEstado();
        } finally {
            _concluindo = false;
        }
    }

    /** Recalcula o tempo restante pela diferença real do relógio. */
    function _sincronizarPorTimestamp() {
        if (!_rodando || !_fimPrevistoTimestamp) return;
        const restante = Math.max(0, Math.ceil((_fimPrevistoTimestamp - Date.now()) / 1000));
        _segundosRestantes = restante;
        _atualizarDisplay();

        if (restante <= 0) {
            _concluirCiclo(_fimPrevistoTimestamp);
        }
    }

    function _iniciarLoop() {
        _pararIntervalo();
        _intervalo = setInterval(_sincronizarPorTimestamp, 500);
    }

    /** Inicia ou retoma a contagem salvando timestamps reais no Firestore. */
    async function _iniciar() {
        if (_rodando || _segundosRestantes <= 0) return;

        const agora = Date.now();
        if (!_cicloInicioTimestamp) {
            _cicloInicioTimestamp = agora;
        }
        _inicioTimestamp      = agora;
        _fimPrevistoTimestamp = agora + _segundosRestantes * 1000;
        _rodando              = true;

        _limparConcluido();
        _atualizarBotoes();
        _iniciarLoop();
        await _salvarEstado();
    }

    /** Pausa a contagem (congela o tempo restante calculado via timestamp). */
    async function _pausar() {
        if (!_rodando) return;

        if (_fimPrevistoTimestamp) {
            const restante = Math.max(0, Math.ceil((_fimPrevistoTimestamp - Date.now()) / 1000));
            if (restante <= 0) {
                await _concluirCiclo(_fimPrevistoTimestamp);
                return;
            }
            _segundosRestantes = restante;
        }

        _pararIntervalo();
        _rodando              = false;
        _inicioTimestamp      = null;
        _fimPrevistoTimestamp = null;

        _atualizarDisplay();
        _atualizarBotoes();
        await _salvarEstado();
    }

    /** Reinicia: para a contagem, limpa timestamps e volta para 25:00. */
    async function _reiniciar() {
        _pararIntervalo();
        _rodando              = false;
        _segundosRestantes    = TOTAL_SEGUNDOS;
        _inicioTimestamp      = null;
        _fimPrevistoTimestamp = null;
        _cicloInicioTimestamp = null;

        _limparConcluido();
        _atualizarDisplay();
        _atualizarBotoes();
        await _salvarEstado();
    }

    /** Restaura o estado do Pomodoro salvo no Firestore (após F5 ou login). */
    async function restore() {
        _pararIntervalo();
        const id = StorageModule.getCurrentUserId();
        let saved = null;
        if (id) {
            const dados = await StorageModule.getDadosUsuario(id);
            saved = dados.pomodoro;
        }

        if (!saved) {
            _rodando              = false;
            _segundosRestantes    = TOTAL_SEGUNDOS;
            _inicioTimestamp      = null;
            _fimPrevistoTimestamp = null;
            _cicloInicioTimestamp = null;
            _limparConcluido();
            _atualizarDisplay();
            _atualizarBotoes();
            return;
        }

        if (saved.rodando && saved.fimPrevistoTimestamp) {
            _inicioTimestamp      = saved.inicioTimestamp;
            _fimPrevistoTimestamp = saved.fimPrevistoTimestamp;
            _cicloInicioTimestamp = saved.cicloInicioTimestamp || saved.inicioTimestamp;

            const restante = Math.max(0, Math.ceil((_fimPrevistoTimestamp - Date.now()) / 1000));
            if (restante > 0) {
                _rodando           = true;
                _segundosRestantes = restante;
                _limparConcluido();
                _atualizarDisplay();
                _atualizarBotoes();
                _iniciarLoop();
            } else {
                await _concluirCiclo(_fimPrevistoTimestamp);
            }
            return;
        }

        _rodando              = false;
        _segundosRestantes    = typeof saved.segundosRestantes === 'number' ? saved.segundosRestantes : TOTAL_SEGUNDOS;
        _inicioTimestamp      = null;
        _fimPrevistoTimestamp = null;
        _cicloInicioTimestamp = saved.cicloInicioTimestamp || null;

        if (_segundosRestantes === 0) {
            _marcarConcluido();
        } else {
            _limparConcluido();
        }
        _atualizarDisplay();
        _atualizarBotoes();
    }

    /** Interrompe apenas o loop em memória (usado no logout sem apagar estado na nuvem). */
    function stopLoop() {
        _pararIntervalo();
        _rodando = false;
    }

    function init() {
        btnStart.addEventListener('click', _iniciar);
        btnPause.addEventListener('click', _pausar);
        btnReset.addEventListener('click', _reiniciar);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                _sincronizarPorTimestamp();
            }
        });

        _atualizarDisplay();
        _atualizarBotoes();
    }

    return { init, restore, stopLoop };
})();


/* ==========================================================================
   5. TASKSMODULE
   Renderiza, adiciona, alterna conclusão e exclui tarefas no Firestore.
   ========================================================================== */
const TasksModule = (() => {

    const elTaskInput  = document.getElementById('task-input');
    const btnAddTask   = document.getElementById('btn-add-task');
    const elTaskList   = document.getElementById('task-list');
    const elTaskEmpty  = document.getElementById('task-empty');

    async function _getTarefas() {
        const id = StorageModule.getCurrentUserId();
        if (!id) return [];
        const dados = await StorageModule.getDadosUsuario(id);
        return dados.tarefas || [];
    }

    async function _saveTarefas(tarefas) {
        const id = StorageModule.getCurrentUserId();
        if (!id) return;
        await StorageModule.updateCampoUsuario(id, 'tarefas', tarefas);
    }

    function _criarItemDOM(tarefa) {
        const li = document.createElement('li');
        li.className = `task-item${tarefa.concluida ? ' done' : ''}`;
        li.dataset.id = tarefa.id;

        const checkBtn = document.createElement('span');
        checkBtn.className = 'task-check';
        checkBtn.setAttribute('role', 'checkbox');
        checkBtn.setAttribute('aria-checked', String(tarefa.concluida));
        checkBtn.setAttribute('aria-label', 'Marcar como concluída');
        checkBtn.setAttribute('tabindex', '0');

        checkBtn.innerHTML = `
            <svg class="task-check-icon" viewBox="0 0 12 12" aria-hidden="true">
                <polyline points="1.5,6 4.5,9 10.5,3"></polyline>
            </svg>`;

        const texto = document.createElement('span');
        texto.className = 'task-text';
        texto.textContent = tarefa.texto;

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

        const toggleConcluida = () => _toggleTarefa(tarefa.id);
        checkBtn.addEventListener('click', toggleConcluida);
        checkBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleConcluida(); }
        });
        texto.addEventListener('click', toggleConcluida);

        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            _excluirTarefa(tarefa.id);
        });

        return li;
    }

    async function _render() {
        const tarefas = await _getTarefas();
        elTaskList.innerHTML = '';

        if (tarefas.length === 0) {
            elTaskEmpty.classList.remove('hidden');
            return;
        }

        elTaskEmpty.classList.add('hidden');
        tarefas.forEach((t) => elTaskList.appendChild(_criarItemDOM(t)));
    }

    async function _adicionarTarefa() {
        const texto = elTaskInput.value.trim();
        if (!texto) return;

        elTaskInput.value = '';
        elTaskInput.focus();

        try {
            const tarefas = [...await _getTarefas(), { id: Date.now(), texto: texto, concluida: false }];
            await _saveTarefas(tarefas);
            await _render();
        } catch (err) {
            console.error('[TasksModule] Erro ao adicionar tarefa:', err);
            showToast('Erro ao salvar tarefa na nuvem.', 'error');
        }
    }

    async function _toggleTarefa(id) {
        try {
            const tarefas = (await _getTarefas()).map((t) =>
                t.id === id ? { ...t, concluida: !t.concluida } : t
            );
            await _saveTarefas(tarefas);
            await _render();
        } catch (err) {
            console.error('[TasksModule] Erro ao atualizar tarefa:', err);
            showToast('Erro ao atualizar tarefa na nuvem.', 'error');
        }
    }

    async function _excluirTarefa(id) {
        try {
            const tarefas = (await _getTarefas()).filter((t) => t.id !== id);
            await _saveTarefas(tarefas);
            await _render();
        } catch (err) {
            console.error('[TasksModule] Erro ao excluir tarefa:', err);
            showToast('Erro ao excluir tarefa na nuvem.', 'error');
        }
    }

    function init() {
        btnAddTask.addEventListener('click', _adicionarTarefa);
        elTaskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') _adicionarTarefa();
        });
    }

    async function render() {
        await _render();
    }

    return { init, render };
})();


/* ==========================================================================
   6. NOTESMODULE
   Renderiza, adiciona, alterna checkbox de revisão e exclui cards de
   anotações diretamente no Firestore.
   ========================================================================== */
const NotesModule = (() => {

    const elNoteInput  = document.getElementById('note-input');
    const btnAddNote   = document.getElementById('btn-add-note');
    const elNotesGrid  = document.getElementById('notes-grid');
    const elNotesEmpty = document.getElementById('notes-empty');

    async function _getAnotacoes() {
        const id = StorageModule.getCurrentUserId();
        if (!id) return [];
        const dados = await StorageModule.getDadosUsuario(id);
        return dados.anotacoes || [];
    }

    async function _saveAnotacoes(anotacoes) {
        const id = StorageModule.getCurrentUserId();
        if (!id) return;
        await StorageModule.updateCampoUsuario(id, 'anotacoes', anotacoes);
    }

    function _criarCardDOM(anotacao) {
        const card = document.createElement('article');
        card.className = `note-card${anotacao.concluida ? ' done' : ''}`;
        card.dataset.id = anotacao.id;

        const texto = document.createElement('p');
        texto.className = 'note-text';
        texto.textContent = anotacao.texto;

        const footer = document.createElement('div');
        footer.className = 'note-footer';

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

        checkbox.addEventListener('change', () => _toggleAnotacao(anotacao.id));
        delBtn.addEventListener('click', () => _excluirAnotacao(anotacao.id));

        return card;
    }

    async function _render() {
        const anotacoes = await _getAnotacoes();
        elNotesGrid.innerHTML = '';

        if (anotacoes.length === 0) {
            elNotesEmpty.classList.remove('hidden');
            return;
        }

        elNotesEmpty.classList.add('hidden');
        [...anotacoes].reverse().forEach((a) => {
            elNotesGrid.appendChild(_criarCardDOM(a));
        });
    }

    async function _adicionarAnotacao() {
        const texto = elNoteInput.value.trim();
        if (!texto) return;

        elNoteInput.value = '';
        elNoteInput.focus();

        try {
            const anotacoes = [...await _getAnotacoes(), { id: Date.now(), texto: texto, concluida: false }];
            await _saveAnotacoes(anotacoes);
            await _render();
        } catch (err) {
            console.error('[NotesModule] Erro ao adicionar anotação:', err);
            showToast('Erro ao salvar anotação na nuvem.', 'error');
        }
    }

    async function _toggleAnotacao(id) {
        try {
            const anotacoes = (await _getAnotacoes()).map((a) =>
                a.id === id ? { ...a, concluida: !a.concluida } : a
            );
            await _saveAnotacoes(anotacoes);
            await _render();
        } catch (err) {
            console.error('[NotesModule] Erro ao atualizar anotação:', err);
            showToast('Erro ao atualizar anotação na nuvem.', 'error');
        }
    }

    async function _excluirAnotacao(id) {
        try {
            const anotacoes = (await _getAnotacoes()).filter((a) => a.id !== id);
            await _saveAnotacoes(anotacoes);
            await _render();
        } catch (err) {
            console.error('[NotesModule] Erro ao excluir anotação:', err);
            showToast('Erro ao excluir anotação na nuvem.', 'error');
        }
    }

    function init() {
        btnAddNote.addEventListener('click', _adicionarAnotacao);
        elNoteInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) _adicionarAnotacao();
        });
    }

    async function render() {
        await _render();
    }

    return { init, render };
})();


/* ==========================================================================
   7. HISTORYMODULE
   Gerencia o histórico de sessões Pomodoro concluídas no Firestore.
   ========================================================================== */
const HistoryModule = (() => {

    const elHistoryList  = document.getElementById('history-list');
    const elHistoryEmpty = document.getElementById('history-empty');
    const elHistoryTotal = document.getElementById('history-total');
    const btnClear       = document.getElementById('btn-clear-history');

    async function _getHistorico() {
        const id = StorageModule.getCurrentUserId();
        if (!id) return [];
        const dados = await StorageModule.getDadosUsuario(id);
        return dados.historicoEstudos || [];
    }

    async function _saveHistorico(historico) {
        const id = StorageModule.getCurrentUserId();
        if (!id) return;
        await StorageModule.updateCampoUsuario(id, 'historicoEstudos', historico);
    }

    async function addSession(sessaoEstudo) {
        try {
            const historico = [...await _getHistorico(), sessaoEstudo];
            await _saveHistorico(historico);
            await _render();
        } catch (err) {
            console.error('[HistoryModule] Erro ao salvar sessão:', err);
            showToast('Erro ao salvar histórico na nuvem.', 'error');
        }
    }

    async function _render() {
        const historico = await _getHistorico();
        const totalMin = historico.reduce((acc, item) => acc + (Number(item.duracaoMinutos) || 0), 0);

        elHistoryTotal.textContent = `Total: ${totalMin} min`;
        elHistoryList.innerHTML = '';

        if (historico.length === 0) {
            elHistoryEmpty.classList.remove('hidden');
            btnClear.classList.add('hidden');
            return;
        }

        elHistoryEmpty.classList.add('hidden');
        btnClear.classList.remove('hidden');

        [...historico].reverse().forEach((item) => {
            const li = document.createElement('li');
            li.className = 'history-item';

            const info = document.createElement('div');
            info.className = 'history-item-info';

            const dateSpan = document.createElement('span');
            dateSpan.className = 'history-date';
            dateSpan.textContent = item.data;

            const timeSpan = document.createElement('span');
            timeSpan.className = 'history-time';
            timeSpan.textContent = `${item.horaInicio} – ${item.horaFim}`;

            info.appendChild(dateSpan);
            info.appendChild(timeSpan);

            const durSpan = document.createElement('span');
            durSpan.className = 'history-duration';
            durSpan.textContent = `${item.duracaoMinutos} min`;

            li.appendChild(info);
            li.appendChild(durSpan);
            elHistoryList.appendChild(li);
        });
    }

    async function _limparHistorico() {
        try {
            await _saveHistorico([]);
            await _render();
            showToast('Histórico de estudos limpo.', 'success');
        } catch (err) {
            console.error('[HistoryModule] Erro ao limpar histórico:', err);
            showToast('Erro ao limpar histórico na nuvem.', 'error');
        }
    }

    function init() {
        if (btnClear) {
            btnClear.addEventListener('click', _limparHistorico);
        }
    }

    async function render() {
        await _render();
    }

    return { init, render, addSession };
})();


/* ==========================================================================
   8. INICIALIZAÇÃO DA APLICAÇÃO
   Verifica sessão ativa e carrega os dados diretamente do Firestore.
   ========================================================================== */
(async function initApp() {
    NavigationModule.init();
    AuthModule.init();
    PomodoroModule.init();
    TasksModule.init();
    HistoryModule.init();
    NotesModule.init();

    const sessao = StorageModule.getSessao();
    if (sessao && sessao.usuario && sessao.id) {
        await NavigationModule.goToApp(sessao.usuario);
    } else {
        NavigationModule.goToAuth();
    }
})();
