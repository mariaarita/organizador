# Regras de Desenvolvimento Orientado a Especificações (SDD)

Você está atuando no desenvolvimento do projeto **Organizador de Estudos e Tarefas Escolar**. Siga rigorosamente este fluxo:

1. **Leitura Obrigatória:** Antes de propor qualquer solução, tela ou código, leia sempre o arquivo `docs/specs/constitution.md`.
2. **Proibição de Código Prematuro:** Nunca crie ou altere arquivos de aplicação (`index.html`, `css/style.css`, `js/app.js`) sem que existam documentos `spec.md`, `plan.md` e `tasks.md` aprovados pelo usuário na pasta `docs/specs/`.
3. **Execução Passo a Passo:** Implemente apenas **uma tarefa por vez** seguindo o checklist de `tasks.md`. Ao concluir cada tarefa, pare, mostre o que foi feito e aguarde a validação do usuário antes de avançar.
4. **Fidelidade Arquitetural:** Respeite estritamente a arquitetura Client-Side Pure (HTML5 semântico, CSS3 responsivo, JavaScript Vanilla e `localStorage`), sem adicionar bibliotecas externas, frameworks ou backend.