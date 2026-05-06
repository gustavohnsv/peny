# Peny - Diretrizes de Desenvolvimento e IA

Este arquivo serve como guia de referência para interações com o assistente de IA (Antigravity) e desenvolvedores do projeto Peny.

## 1. Fluxo de Trabalho (IA)
- **Execução em Etapas**: Para tarefas complexas ou com múltiplos arquivos, a IA deve dividir o trabalho em partes lógicas e solicitar aprovação ao usuário antes de prosseguir para a próxima etapa.
- **Verificação Contínua**: Toda alteração deve ser revisada para garantir que não quebra funcionalidades existentes (retrocompatibilidade) e que respeita as tipagens do TypeScript.
- **Padrão Premium**: Manter a estética de "fingertip responsiveness", animações fluidas (Fade/Zoom) e feedback tátil/visual imediato.
- **Preservação de Estrutura**: É proibido sobrescrever arquivos com versões genéricas ou antigas da IA. Toda modificação deve respeitar estritamente as propriedades (props), interfaces e a estrutura atual do arquivo no workspace.

## 2. Padrões de Código
- **Tematização**: É terminantemente proibido o uso de cores fixas do Tailwind (ex: `bg-zinc-100`) ou códigos Hexadecimais (ex: `#FFFFFF`) diretamente nos componentes.
  - **Obrigatório**: Usar o hook `useThemeColors` e aplicar estilos via `style={{ backgroundColor: colors.surface }}` ou similares.
- **Animações**: Priorizar `react-native-reanimated` para transições de tela e componentes interativos.
- **Tipagem**: Manter o TypeScript estrito. Se uma prop mudar em um componente, ela deve ser atualizada no `App.tsx` e em seus respectivos tipos/interfaces.
- **Comentários**: É terminantemente proibido deixar comentários no código. O código deve ser limpo e autoexplicativo. Remova qualquer comentário explicativo, de lógica ou placeholders.

## 3. Padrão de Commits
Os commits devem seguir o padrão **Conventional Commits**, seguindo estas regras obrigatórias:
- **Idioma e Caixa**: Todo o commit (incluindo tipo e descrição) deve ser escrito obrigatoriamente em **inglês** e em **letras minúsculas**.
- **Estrutura**:
  ```
  tipo(escopo): descrição curta em inglês e minúsculo

  - detalhe da mudança 1 em inglês e minúsculo
  - detalhe da mudança 2 em inglês e minúsculo
  ```
- **Exemplos**:
  - `feat(onboarding): add user goal screen`
  - `fix(ui): resolve alignment issue on balance card`

## 4. Como usar estas diretrizes
- Ao iniciar uma nova tarefa complexa, peça para a IA ler este arquivo (`CODING_GUIDELINES.md`).
- Se a IA começar a fazer muitas alterações de uma vez, relembre-a: "Siga o passo a passo do arquivo de diretrizes".
- Use este arquivo para adicionar novas regras conforme o projeto crescer.
