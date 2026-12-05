# Prompt para o Claude Code: site Mais Empresas

Copie tudo abaixo da linha e cole no Claude Code, na raiz do projeto.
Antes, exporte os 6 documentos de texto (um por página) em Markdown para `docs/conteudo/` com estes nomes:
`home.md`, `mais-tecnologia.md`, `mais-wifi.md`, `mais-guias.md`, `cases.md`, `institucional.md`.

---

## Contexto

Você vai atualizar o site institucional **Mais Empresas** (grupo com as empresas MAIS Tecnologia, MAIS Wi-Fi, MAIS GuIAs e MAIS Pesquisas, esta última "em breve"). O site já tem home, uma página por empresa, cases e rodapé. Os textos aprovados (ou em aprovação) estão em `docs/conteudo/`. Sua tarefa é aplicar esses textos e as correções abaixo, sem mudar a stack.

## Regras de trabalho

1. **Primeiro, só leia.** Identifique a stack, a estrutura de pastas, onde ficam os textos, os componentes e os estilos. Responda com um resumo curto e um plano em etapas (uma etapa por página) e **espere meu "ok"** antes de editar.
2. Trabalhe **uma página por vez**. Ao fim de cada etapa, rode o build/lint/testes existentes e me diga o que mudou (arquivos e resumo).
3. **Não faça commit, push nem instale dependências novas** sem eu pedir. Se achar uma dependência necessária, explique e pergunte.
4. **Não invente dados.** Número, nome de cliente, depoimento ou afirmação que não esteja nos documentos não pode entrar.
5. Marcações `[CONFIRMAR]` e `[CLIENTE DEFINE]` dos documentos **não devem aparecer na tela**. Para cada uma, deixe um comentário `TODO(confirmar): ...` no código, com conteúdo provisório neutro, e liste todas no final em uma tabela (arquivo, trecho, o que falta).
6. Mantenha o que já funciona (rotas, formulário, botão Área do cliente, política de privacidade). Altere só o necessário.

## Correções globais (todas as páginas)

- **Nome:** a marca do site é **Mais Empresas**. Troque "Grupo Mais Empresas" por "Mais Empresas" em título da aba, rodapé e textos visíveis. Mantenha "Grupo" apenas em URLs e domínio.
- **Assinatura única:** use "Um mundo mais conectado, seguro e sustentável." como única frase institucional (hero da home e rodapé). Remova: "Tecnologia com propósito", "Conexão + proteção + inteligência", "Tecnologia que conecta. Inteligência que transforma.", "Seu desafio merece mais possibilidades", "Nossa próxima conexão", "Possibilidades sem limites".
- **Chamadas de ação concretas:** "Solicitar proposta", "Falar com um especialista", "Entrar na Área do cliente". Nada de "Vamos conectar possibilidades".
- **Remover a seção "Energia limpa e autônoma"** (OMNIFLOW, OMNILED, gerador fotovoltaico) da página MAIS Tecnologia e qualquer menção a esses produtos no site.
- **Citações de depoimentos:** nunca truncar com reticências no meio da frase. Use o trecho curto indicado nos documentos.
- **Anatel e CREA-PR** saem de "Parceiros" e vão para um grupo "Registros e certificações".
- **Mambo** não deve aparecer em lugar nenhum.
- **Números:** use exatamente os dos documentos; os marcados `[CONFIRMAR]` ficam provisórios com TODO.
- **Cabeçalho:** logo maior (o "EMPRESAS" precisa ser legível). Botão "Área do cliente" sempre visível; no celular, dentro do menu e também fixo no topo.
- **Botão flutuante de WhatsApp** com mensagem pré-preenchida por página (ex.: "Olá! Vim pela página da MAIS Wi-Fi e gostaria de uma proposta."). Número em uma única constante de configuração.

## Tarefas por página

### Home (`home.md`)
- Unir as duas seções seguidas "Por onde começar" em uma só: "O que você precisa resolver?" com 4 cards (texto no documento). Remover o card "Quero integrar soluções".
- Faixa de números: "20 anos de atuação" no lugar de "2006".
- Hero: corrigir o rótulo "Abaixo: tudo integrado", que está ilegível (azul sobre azul). Trocar o iceberg genérico por um asset de marca (peça o arquivo se não houver) ou por foto real.
- Seção do iceberg: remover o texto duplicado do hero e a linha com ícone "+" sem função.
- Cards das empresas: adicionar o 4º card discreto "MAIS Pesquisas · Em breve", sem link.
- Projeto modelo: manter o layout, trocando o placeholder cinza por imagem real quando existir (use um componente de imagem com estado vazio elegante até lá).
- Clientes e parceiros: logos maiores, em escala de cinza escuro, com cor ao passar o mouse; três grupos (Clientes, Parceiros, Registros e certificações).
- Vídeos: abas por tema (Institucional, Frotas, Redes e segurança), carregando o player só ao clicar.

### MAIS Tecnologia (`mais-tecnologia.md`)
- "Tudo na mesma fibra": 8 cards em grade 4×2 (unir Monitoramento e CFTV), sem card órfão.
- Nova seção "Vantagens para quem constrói, para quem mora e para quem opera" (3 colunas).
- "Da ideia à rede integrada": linha do tempo de 6 etapas.
- "Onde se aplica": cards com ícones no lugar do bloco de texto.
- Cases: grade com altura uniforme; incluir o Instituto Maringaense de Autismo como faixa "Responsabilidade social".
- FAQ com as 5 perguntas do documento.

### MAIS Wi-Fi (`mais-wifi.md`)
- Ampliar a página conforme o documento: "Como funciona" (3 passos), "Para quem é", Privacidade e LGPD, case de Maringá e Apucarana (números e lista de locais), depoimento e FAQ específico.
- Remover a repetição do título do hero na seção seguinte.

### MAIS GuIAs (`mais-guias.md`)
- Hero com imagem do equipamento ou do software no lugar do logo repetido.
- Seção "O que a IA enxerga": criar o componente com os itens do documento; enquanto estiverem `[CLIENTE DEFINE]`, **não renderizar a seção** e deixar TODO.
- Tabela comparativa MV01 a MV06 (dados no documento), rolando na horizontal no celular.
- Seção "Profissionalize sua frota" (ecossistema) e "Softwares inclusos".
- Trocar a lista de características em barras empilhadas por grade de ícones 2×3.
- Cases: card de Maringá e espaço para Cidade Verde e Apucarana (oculto até autorização).
- Corrigir a etiqueta "Órgão público" do card de Maringá (ver documento).

### Cases (`cases.md`)
- Página de listagem com filtros por empresa do grupo e uma página por case (Desafio, Solução, Resultado, números, depoimento).
- Campos sem dado ficam ocultos até serem preenchidos, sem texto de preenchimento visível.

### Sobre, Suporte e Contato (`institucional.md`)
- Criar/atualizar as três páginas e o rodapé conforme o documento.
- Suporte: botão da Área do cliente aponta para uma constante de configuração (URL do portal GLPI, ainda a definir).
- Contato: formulário com validação, consentimento LGPD obrigatório, mensagens de sucesso e erro do documento, proteção contra spam (honeypot ou captcha) e confirmação por e-mail para a equipe.

## Direção visual

- **Cores:** azul-claro #27AAE1 só em fundos escuros ou elementos grandes; **textos e botões em #0071A6**; cinza #6D6E71; escuro #1B1D21. Textos pequenos precisam ter contraste mínimo 4.5:1.
- **Tipografia:** manter a fonte atual dos títulos; rótulos em mono com **pelo menos 12 px** e cor escura. Destacar uma palavra em azul no título **só** no hero e no fechamento, não em todos os títulos.
- **Variedade de layout:** não usar só cards brancos arredondados. Alternar com seções de foto em largura total, painéis de números, tabela, linha do tempo e blocos texto + imagem.
- **Motivo do iceberg:** a "linha d'água" como detalhe recorrente (uma linha fina entre seções) e fundos que escurecem conforme a rolagem, sem animação pesada. Respeitar `prefers-reduced-motion`.
- **Um motivo gráfico por empresa**, na mesma paleta: ondas/sinal para Wi-Fi, linhas de fibra para Tecnologia, "lente" circular (do logo) para GuIAs. Use ondas concêntricas como textura de fundo, como na capa do catálogo MDVR.
- **Fotos reais** no lugar de placeholders; imagens com `alt` descritivo, formatos modernos e `loading="lazy"`.
- **Mobile primeiro:** conferir 360, 390, 768, 1024 e 1440 px; tabelas rolando em contêiner próprio; alvos de toque de pelo menos 44 px.

## SEO, analytics e desempenho

- Título e descrição por página conforme os documentos; Open Graph; `Organization` em dados estruturados (schema.org); `sitemap.xml` e `robots.txt`.
- Preparar redirecionamentos 301 de `maisempresas.net` para o novo domínio (arquivo de configuração; não ativar sem meu aviso).
- Eventos de analytics (GA4 via Tag Manager): clique em WhatsApp, em "Área do cliente", em "Solicitar proposta", envio do formulário e reprodução de vídeo. Respeitar o consentimento de cookies.
- Vídeos incorporados só após clique; imagens otimizadas; fontes com `font-display: swap`.

## Critérios de aceite

- Nenhuma menção a Energia, OMNIFLOW, OMNILED ou Mambo.
- Nenhuma citação truncada; nenhuma frase de efeito fora da lista aprovada.
- Nenhum `[CONFIRMAR]` ou `[CLIENTE DEFINE]` visível na tela.
- Build, lint e testes passando; sem erros no console.
- Lighthouse: acessibilidade ≥ 95 e boas práticas ≥ 95 nas 6 páginas.
- Entrega final: lista de arquivos alterados e a tabela de pendências (item 5 das regras).
