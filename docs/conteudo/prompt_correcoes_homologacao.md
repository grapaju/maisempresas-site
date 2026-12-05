# Prompt de correções: site Mais Empresas (homologação)

Cole no Claude Code, na raiz do projeto. Ambiente: https://homologacao.grupomaisempresas.com.br/

---

## Contexto e regras

Você vai corrigir o site Mais Empresas em homologação com base em uma revisão. Trabalhe em etapas pequenas.

1. **Primeiro leia o projeto** (stack, rotas, componentes, onde ficam textos e imagens) e me devolva um plano curto com os arquivos que pretende alterar. Espere meu "ok".
2. Sem commit, push ou novas dependências sem eu pedir.
3. **Não invente dados.** Se um número ou nome não estiver neste prompt, deixe o campo oculto e um comentário `TODO(confirmar): ...`.
4. Ao final de cada etapa rode build/lint/testes e liste os arquivos alterados.
5. No fim, entregue uma tabela com todos os `TODO(confirmar)` (arquivo, trecho, o que falta).

## Etapa 1: erros e conteúdo que deveria ter saído

1. **Manter a seção "Energia limpa e autônoma"** (OMNIFLOW, OMNILED, Gerador fotovoltaico) em `/solucoes/tecnologia`. Só será removida se o Marcelo pedir. Não altere essa seção. Dica: mantenha o conteúdo isolado em um componente próprio, para que a remoção futura seja simples.
2. **Corrigir os links do rodapé** "MAIS GuIAr": apontam para `/solucoes/guias` (erro 404); a rota correta é `/solucoes/guiar`. Centralize os links em um único lugar e confira todos os links internos do site (menus, rodapé, cards, botões) procurando outros 404.
3. **Hospedar localmente** o logo do GuIAr e a imagem de compartilhamento (og:image) da home, hoje em `horizons-cdn.hostinger.com` e `images.hostinger.com`. Use SVG (ou PNG otimizado) em `/logos/`, como os demais, e atualize `og:image` e `twitter:image`.
4. **Erro de texto:** "Fundado em 2006 e com atuação em todo o Brasil, a Mais Empresas…" → "**Fundada** em 2006…".
5. **Parceiros:** os logos "Parceiro 13" a "Parceiro 16" estão sem nome. Use o nome real no `alt` (peça a lista se não houver) e crie o grupo **"Registros e certificações"** para Anatel e CREA-PR, fora de "Parceiros".

## Etapa 2: faixa azul de números (home)

Substituir os 4 números atuais por números **institucionais, sem citar cliente ou empreendimento**, arredondados para baixo, no formato "mais de". Texto provisório:

| Número | Legenda |
|---|---|
| 20 anos | de atuação em todo o Brasil |
| +400 | veículos monitorados com gravador MDVR |
| +30 mil | acessos Wi-Fi por dia |
| (4º número) | oculto até eu definir; deixe `TODO(confirmar)` |

Regras: não usar a palavra "conectados" ligada a lotes; os valores ficam em **um único arquivo de configuração** para facilitar a atualização; qualquer número sem confirmação deve ficar marcado com `TODO(confirmar)`.

O número do Jardins de Monet continua apenas na seção "Projeto modelo" e na página do case, com a legenda "lotes" (não "lotes conectados").

## Etapa 3: Wi-Fi e Monet (dados em conflito)

1. **Ocultar "50 hotspots Wi-Fi"** (home e página do case do Monet) até confirmação. Deixe `TODO(confirmar)`: o plano prevê a retirada de APs do Monet.
2. Na lista "Locais atendidos" da página Wi-Fi, deixar só **Aeroporto, Terminal Intermodal e praças públicas**; os demais ficam ocultos com `TODO(confirmar autorização/lista)`.
3. Não exibir contagem de câmeras, metragem de fibra nem estatísticas de chamados em nenhuma página.

## Etapa 4: suporte e contato

1. Enquanto o portal GLPI não existir, trocar o rótulo do botão **"Área do cliente"** (cabeçalho, seção de suporte, rodapé) por **"Suporte"**. Deixe o texto do rótulo e a URL do portal em constantes de configuração, para voltar a "Área do cliente" quando o portal estiver no ar.
2. Adicionar **botão de WhatsApp** (fixo no canto inferior direito, no celular e no desktop) com mensagem pré-preenchida por página, por exemplo: "Olá! Vim pela página da MAIS Wi-Fi e gostaria de uma proposta." Número em uma constante única (hoje: 44 99102-9009, a confirmar se é o do suporte).
3. Na seção de suporte da home, o botão "Falar com o atendimento" deve oferecer WhatsApp e telefone, e não só rolar até o formulário.

## Etapa 5: página MAIS GuIAr

Os textos estão em `docs/conteudo/mais-guias.md`. Aplicar:

1. Título do hero "Mais inteligência em cada trajeto" e título da seção seguinte **"Imagens que viram informação."** (hoje os dois são iguais).
2. Seção **"Feito para veículos"** com a grade de características (2×3 com ícones).
3. **Tabela MV01 a MV06** (dados no documento), rolando na horizontal no celular.
4. Seções **"Profissionalize sua frota"** (ecossistema) e **"Softwares inclusos"**, com imagem quando eu enviar; sem imagem, o bloco deve ficar elegante, sem placeholder cinza visível.
5. **Não criar a seção "O que a IA enxerga"** enquanto o cliente não definir os itens. Deixe um `TODO`.
6. Substituir o logo repetido do hero por foto do equipamento ou da tela do software, quando houver.

## Etapa 6: home e SEO

1. Conferir o título (H1) atual da home, "Redes de fibra, Wi-Fi e monitoramento". Manter, e usar **"Um mundo mais conectado, seguro e sustentável."** como linha acima do título ou como subtítulo, para a frase aprovada aparecer no topo.
2. Os rótulos "Acima: conectividade / Abaixo: tudo integrado" do hero devem ter contraste mínimo de 4.5:1 e não podem ficar sobre a imagem do iceberg.
3. **Homologação:** adicionar `noindex` e `Disallow: /` em `robots.txt` **somente nesse ambiente**. Deixar `canonical`, `og:url`, `sitemap.xml` e redirecionamentos 301 de `maisempresas.net` preparados por variável de ambiente, para trocar no go-live sem editar páginas.

## Etapa 7: verificação final

- Percorrer as 6 páginas em 360, 390, 768, 1024 e 1440 px.
- Lighthouse (acessibilidade e boas práticas ≥ 95).
- Testar o envio do formulário, o consentimento LGPD, a pré-seleção da solução pelos parâmetros `?solucao=` e as mensagens de sucesso e erro.
- Entregar: lista de arquivos alterados, tabela de `TODO(confirmar)` e o que **não** foi feito, com o motivo.
