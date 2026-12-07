# Validação da reconstrução VOLT

Revisão realizada em 7 de dezembro de 2026. Os testes abaixo foram executados na prévia local, antes da publicação.

## Verificações concluídas

- TypeScript sem erros.
- Build de produção com Vite.
- Revisão visual em desktop, viewport de aproximadamente 1363 × 936.
- Revisão responsiva em iframe de 390 × 844, incluindo menu, catálogo e modal de detalhes.
- Nenhuma imagem quebrada, nenhum ID HTML duplicado e nenhuma rolagem horizontal da página na revisão desktop.
- Na revisão móvel: largura do documento igual à largura útil do viewport; modal com rolagem vertical e sem transbordamento horizontal.
- Busca por “teclado” encontrou o VOLT K75.
- Categoria Periféricos mostrou os dois produtos correspondentes.
- Ordenação por menor preço colocou Audio H1 antes de K75.
- Adição, incremento de quantidade e total: dois teclados de R$ 649,00 resultaram em R$ 1.298,00.
- Cópia da seleção conferida no conteúdo da área de transferência.
- Seleção preservada depois de recarregar a página.
- Perfil Creator atualizou texto, apresentação e especificações do perfil.
- Menu móvel abriu, fechou e navegou para Produtos.
- Modal de detalhes abriu e devolveu o foco ao controle de origem ao fechar.
- Opção de movimento reduzido alterou o estado da página e desativou a faixa animada.
- Ilustração alternativa separou placa-mãe, cooler, RAM, GPU, painel frontal e vidro; posições e resultado visual conferidos.

## Limite da verificação gráfica

O navegador de teste não disponibilizou WebGL2. O componente registrou `data-renderer="fallback"` e `data-renderer-reason="webgl2-unavailable"`, sem exceção de aplicação. A versão WebGL foi compilada e revisada em código, incluindo controles de arraste/teclado, mas **não foi renderizada visualmente nesta sessão**. O modo SVG animado foi revisado visualmente.

A implementação escolhe o renderizador compatível com o navegador. As duas alternativas preservam a narrativa de separação das peças; a rotação livre do modelo pertence à versão WebGL.

## Escopo

Catálogo, preços e produtos são conceituais. Não há processamento de pagamento, estoque real, autenticação, envio automático de pedidos ou integração comercial. A lista fica local no navegador e pode ser copiada ou baixada pelo visitante.

Os arquivos de configuração Netlify e Vercel preparam builds nessas plataformas. A publicação realizada nesta tarefa utiliza Sites; outras hospedagens não foram ativadas.
