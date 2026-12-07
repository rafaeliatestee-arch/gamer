# VOLT — Brief de reconstrução

Data desta reconstrução: **7 de dezembro de 2026**.

Este documento registra as referências recuperadas e as decisões adotadas para reconstruir a landing page VOLT. **Não é uma transcrição do prompt detalhado original:** o texto integral da resposta que continha aquele “super prompt” não foi recuperado. O pedido do usuário, o título da conversa e os arquivos da implementação anterior foram recuperados.

## Referências recuperadas

### Conversa de origem

Título: **“Prompt para landing page gamer”**, de **5 de dezembro de 2026**.

Pedido original do usuário, preservado como apareceu no histórico:

> ME DE UM SUPOER PROMPT PRA CRIAR UMA LANDPAGE SUPER ANIMADA COM PARALAX GPSD,OU SEI LA O NOME DAUQELAS BIBLIOTECA DE ANMCOES,TRANSICOES TOP E DE UQLAIDADE PARA UMA LANDPAGE DE UMA LOJA DE ELETRONICOS COM FOCO EM PC VIDEO GAMES E ETC,UMA QUE DEIXE PESSOAS E A LOJA DE BOCA CAIDA COM AS ANCIMEOS E QUIALIDE DE TIPOGRAFIO ,CORES E TUDO MAIS BEM CRIADO

O pedido seguinte foi criar o site e entregá-lo em uma pasta ou com um link de visualização. Em 7 de dezembro, Rafael pediu uma nova implementação, com melhoria do visual e das tecnologias, e informou ter criado o repositório `gamer`.

### Arquivos anteriores

Foram recuperados `VOLT-Landing-Page.zip` e `volt-preview.png`, salvos em **5 de dezembro de 2026**. O ZIP contém `index.template.html`, `styles.css`, `app.js`, `build_art.py`, `symbols.html`, `pc-scene.html`, `build.py`, `index.html` e `LEIA-ME.txt`.

O `LEIA-ME.txt` original documentava explicitamente que a página utilizava **JavaScript, CSS e SVG nativos**, `requestAnimationFrame` e seções sticky. A arte do computador era uma ilustração vetorial em perspectiva, e não um modelo WebGL. A implementação anterior não carregava GSAP ou Three.js. Essas limitações descrevem aquela implementação; não decorrem, por si só, da ausência de um repositório GitHub.

## Direção visual preservada

- Marca conceitual **VOLT / Beyond Technology**.
- Fundo preto e grafite; contraste claro; destaque em laranja elétrico.
- Paleta original recuperada: `#090909`, `#f1f0eb`, `#a3a3a0` e `#ff571f`.
- Abertura com a mensagem **“POTÊNCIA. SEM LIMITES.”**, título de grande escala e computador com iluminação laranja.
- Linguagem industrial e refinada, com materiais escuros, metal, vidro e iluminação controlada.
- Hardware como protagonista, acompanhado por uma hierarquia clara de títulos, explicações e ações.

A nova versão usa a família visual `#09090b`, `#131315`, `#f2f1ed`, `#a1a1a4` e `#ff5a24`, ajustando tons para o novo sistema. A tipografia anterior dependia de Arial/Helvetica; a reconstrução utiliza Barlow Condensed para títulos, Space Grotesk para elementos de tecnologia e Manrope para leitura.

## Narrativa reconstruída

1. **Abertura:** apresentar a marca, a promessa visual e o computador protagonista.
2. **Por dentro da potência:** explorar gabinete, estrutura e componentes, com sequência de quatro etapas.
3. **Universo VOLT:** apresentar PCs, consoles, hardware, periféricos e monitores.
4. **Gráficos:** dar destaque visual à placa de vídeo e ao próximo upgrade.
5. **Catálogo:** permitir que o visitante encontre, compare visualmente e selecione produtos conceituais.
6. **Seu setup:** alternar entre perfis competitivo, criação e entusiasta.
7. **Marca e encerramento:** concluir a apresentação e levar à seleção de equipamentos.

Essa progressão vem da estrutura dos arquivos anteriores. Layout, tipografia, imagens, modelagem e a organização React foram trabalhados novamente para a versão atual.

## Implementação atual

| Parte                   | Implementação                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Base                    | React, TypeScript e Vite, com build estático e dependências reproduzíveis pelo `package-lock.json`.                                       |
| Rolagem e movimento     | GSAP e ScrollTrigger para entradas, parallax, progresso e sequência de engenharia; Lenis sincronizado ao ticker do GSAP.                  |
| Flip                    | Reorganização de produtos implementada com `Flip.getState` e `Flip.from`, respeitando movimento reduzido.                                 |
| Computador              | Cena procedural com Three.js, React Three Fiber e recursos do Drei.                                                                       |
| Compatibilidade gráfica | WebGL2 condicional, carregamento gradual e fallback SVG quando a cena não pode renderizar.                                                |
| Catálogo                | Busca sem distinção de acentos, filtros por categoria, preço crescente/decrescente e detalhes.                                            |
| Seleção                 | Estado local persistido, quantidade limitada, remoção e resumo copiável ou baixável.                                                      |
| Acessibilidade          | Diálogos nativos, foco e Escape, controles de teclado, layout responsivo e movimento reduzido.                                            |
| Imagens                 | SVGs derivados da arte anterior e novas imagens conceituais otimizadas em WebP. Os prompts estão em [asset-prompts.md](asset-prompts.md). |

## Limites do escopo

O pedido é uma landing page demonstrativa de alto cuidado visual para portfólio. A aplicação não possui conta de cliente, administração de estoque, pagamento, banco de dados ou envio real de pedidos. Valores, especificações e produtos são ilustrativos e estão identificados dessa forma na interface.

O catálogo e a seleção são funcionalidades efetivas no navegador. O computador 3D é uma implementação efetiva no código, condicionada ao suporte do renderizador. Uma sessão que usa fallback SVG não deve ser descrita como validação visual do WebGL. A publicação também deve ser confirmada pelo serviço responsável antes de tratar uma URL esperada como disponível.

## Critérios de revisão

- Conferir leitura e composição em desktop e celular, inclusive o título com acentos.
- Garantir navegação, filtros, busca, detalhes, seleção, quantidades e resumo sem dependência de backend.
- Conferir o fechamento e a rolagem dos diálogos e a navegação por teclado.
- Validar tanto a apresentação com WebGL quanto a alternativa vetorial quando os ambientes permitirem.
- Respeitar movimento reduzido e evitar que a cena capture a rolagem vertical de toque.
- Executar a verificação TypeScript e o build antes da publicação.
- Registrar limitações de verificação sem transformar uma intenção ou dependência em funcionalidade comprovada.
