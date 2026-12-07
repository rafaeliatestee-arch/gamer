# VOLT — Beyond Technology

Landing page conceitual de uma loja de tecnologia, criada para o portfólio de Rafael Menezes. A experiência combina direção visual em preto, grafite e laranja, tipografia expressiva, apresentação de hardware, catálogo interativo e seleção de produtos para orçamento.

Repositório: [rafaeliatestee-arch/gamer](https://github.com/rafaeliatestee-arch/gamer).

## O que está implementado

- Abertura com tipografia animada, computador em destaque e navegação entre seções.
- História visual dos componentes do computador, com etapas controladas pela rolagem no desktop e controles diretos para explorar a sequência.
- Cena de computador construída com malhas 3D, iluminação e materiais; usa WebGL2 quando o navegador oferece suporte. A representação SVG mantém o conteúdo disponível quando o renderizador não pode iniciar.
- Categorias com navegação horizontal, destaque de placa gráfica e três perfis de setup.
- Catálogo com oito produtos conceituais, busca que ignora acentos, filtros, ordenação por preço e detalhes de cada produto.
- Seleção persistida neste navegador, alteração de quantidades, remoção, total ilustrativo e resumo copiável ou baixável em texto.
- Layout responsivo, navegação por teclado, diálogos nativos e tratamento de `prefers-reduced-motion`.

**É um projeto demonstrativo:** nomes, produtos, imagens, configurações e valores são conceituais. Não há checkout, pagamento, estoque real, autenticação, banco de dados ou envio de pedido para uma loja. Nenhum dado da seleção é enviado para um servidor pelo código do projeto.

## Executar localmente

Use Node.js **22.12.0 ou superior** e npm. O arquivo `package-lock.json` guarda as versões resolvidas; mantenha-o junto com `package.json`.

```bash
git clone https://github.com/rafaeliatestee-arch/gamer.git
cd gamer
npm ci
npm run dev
```

Abra o endereço local exibido pelo Vite no terminal. Esta versão usa módulos e processo de build: para desenvolvimento, utilize o servidor, em vez de abrir `index.html` diretamente pelo sistema de arquivos.

### Verificar e gerar a versão de publicação

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run build` executa a verificação TypeScript e produz o site estático em `dist/`. O servidor de `preview` serve esse resultado localmente; ele não publica o site na internet.

Para reproduzir uma instalação, use `npm ci`. Alterações intencionais de dependências devem atualizar `package.json` e `package-lock.json` juntos. Não é necessário configurar `.env`, chaves de API ou serviços externos para executar esta demonstração.

## Tecnologias e responsabilidades

| Tecnologia                   | Uso no projeto                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| React + TypeScript           | Componentes, estado, catálogo, seleção e controles acessíveis.                                                                        |
| Vite                         | Servidor local, processamento dos módulos e build estático.                                                                           |
| GSAP + ScrollTrigger         | Entrada dos elementos, revelações, parallax, etapas da engenharia e progresso de rolagem.                                             |
| GSAP Flip                    | Reorganização animada do catálogo ao filtrar, buscar e ordenar, com `Flip.getState` e `Flip.from`; respeita movimento reduzido.       |
| Lenis                        | Suavização da rolagem por roda do mouse, sincronizada com o ticker do GSAP. Pausa com diálogos abertos e respeita movimento reduzido. |
| Three.js + React Three Fiber | Renderização do computador procedural, materiais, iluminação, rotação e separação dos componentes.                                    |
| Drei                         | Ambiente de iluminação, `Lightformer` e sombras de contato da cena.                                                                   |
| Fontsource                   | Fontes servidas com o próprio build: Barlow Condensed, Manrope e Space Grotesk.                                                       |
| Lucide React                 | Ícones vetoriais da interface.                                                                                                        |

As versões efetivamente instaladas estão em [package-lock.json](package-lock.json). Não há carregamento dessas bibliotecas por CDN em tempo de execução.

## Organização do código

| Caminho                        | Responsabilidade                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `src/App.tsx`                  | Composição da página, seções, navegação e coreografia de rolagem.                 |
| `src/main.tsx`                 | Entrada React e importação das fontes.                                            |
| `src/styles.css`               | Sistema visual e layouts da página.                                               |
| `src/catalog.ts`               | Produtos, categorias, especificações ilustrativas e formatação de preços.         |
| `src/components/Commerce.tsx`  | Catálogo, detalhes, seleção e persistência local.                                 |
| `src/commerce.css`             | Estilos dos componentes de catálogo e orçamento.                                  |
| `src/components/RigScene.tsx`  | Cena 3D procedural, interação, controle de renderização e fallback.               |
| `public/assets/`               | Imagens WebP e representações vetoriais utilizadas no site.                       |
| `docs/brief.md`                | Brief de reconstrução e distinção entre referências recuperadas e decisões novas. |
| `docs/asset-prompts.md`        | Prompts das imagens conceituais criadas para esta versão.                         |
| `netlify.toml` / `vercel.json` | Configuração de publicação estática nas respectivas plataformas.                  |

## 3D, desempenho e fallback

O arquivo `RigScene.tsx` contém uma cena WebGL real, com gabinete, componentes separados e materiais. Ela é carregada por importação dinâmica e depende do suporte a WebGL2 do navegador. A interface inicia com uma imagem SVG e preserva essa alternativa quando WebGL2 está indisponível ou há falha na cena.

Na renderização 3D, arraste horizontalmente para girar o computador. Com a área focada, as setas ajustam a rotação e `Home` retorna à orientação inicial. A interação por toque mantém a rolagem vertical da página. A densidade de pixels é limitada e os movimentos contínuos são pausados quando a cena ou a aba não está visível. Movimento reduzido desativa a animação contínua e permite renderização sob demanda.

Uma imagem SVG visível por si só não comprova que a cena WebGL foi executada. Para diagnosticar, inspecione o atributo `data-renderer` do contêiner da cena: ele informa `loading`, `webgl` ou `fallback`. `data-renderer-reason` registra indisponibilidade de WebGL2 ou erro da cena quando aplicável. A verificação visual deve considerar os dois caminhos.

## Dados locais

A seleção usa a chave `volt-selection-v2` em `localStorage`. O código aceita apenas IDs conhecidos e quantidades inteiras de 1 a 99. Valores inválidos são descartados; se o armazenamento estiver bloqueado, a seleção continua disponível em memória enquanto a página permanece aberta.

O botão de copiar usa a área de transferência do navegador. Caso ela esteja indisponível, o resumo pode ser baixado como `.txt`; também há um controle próprio para esse download. O site não envia e-mail, WhatsApp, pedido ou cobrança.

## Publicação

O resultado necessário para hospedagem é a pasta `dist/`, gerada por `npm run build`. A página utiliza âncoras para navegação e não depende de um roteador de URLs internas. Os caminhos de assets usam a base configurada no Vite.

### Netlify

Importe este repositório na plataforma. [netlify.toml](netlify.toml) define `npm run build`, publicação de `dist` e Node 22. As dependências são instaladas pela etapa normal de build da plataforma; o lockfile deve acompanhar o repositório.

### Vercel

Importe este repositório como projeto Vite. [vercel.json](vercel.json) define instalação com `npm ci`, build com `npm run build` e saída em `dist`. Não há função de servidor nesta implementação.

Esses arquivos preparam o projeto para hospedagem; sua presença não significa que uma publicação nessas plataformas já aconteceu. Uma URL pública ou privada deve ser considerada disponível somente depois da confirmação do serviço de publicação.

Referências de configuração: [Netlify — configuração por arquivo](https://docs.netlify.com/build/configure-builds/file-based-configuration/) e [Vercel — configuração estática](https://vercel.com/docs/project-configuration/vercel-json).

## Personalizar para uma loja real

Substitua a marca, o catálogo, as imagens, os dados de atendimento e os textos conceituais por informações verificadas da empresa. Caso o escopo passe a incluir pedidos reais, implemente armazenamento, validação no servidor, integração de pagamento e políticas comerciais adequadas. Os controles atuais representam uma lista local para demonstração, e não uma operação de comércio eletrônico.
