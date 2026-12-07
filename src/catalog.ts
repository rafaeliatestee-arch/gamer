export const categories = [
  "Todos",
  "PCs",
  "Consoles",
  "Hardware",
  "Periféricos",
  "Monitores",
] as const;

export type ProductCategory = Exclude<(typeof categories)[number], "Todos">;

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  tag: string;
  price: number;
  image: string;
  imageClass?: string;
  description: string;
  specs: { label: string; value: string }[];
};

export const products: Product[] = [
  {
    id: "pc-apex",
    name: "VOLT Apex",
    category: "PCs",
    tag: "JOGUE EM OUTRO NÍVEL",
    price: 7490,
    image: "pc.svg",
    imageClass: "product-image-pc",
    description:
      "O ponto de partida para um setup sem concessões. Um conceito de PC gamer com refrigeração líquida e espaço para evoluir.",
    specs: [
      { label: "Memória", value: "32 GB DDR5" },
      { label: "Armazenamento", value: "SSD NVMe 1 TB" },
      { label: "Refrigeração", value: "Liquid cooling 360 mm" },
      { label: "Perfil", value: "Gaming / multitarefa" },
    ],
  },
  {
    id: "pc-studio",
    name: "VOLT Studio",
    category: "PCs",
    tag: "CRIE SEM PAUSAR",
    price: 9990,
    image: "pc.svg",
    imageClass: "product-image-pc product-image-studio",
    description:
      "Uma estação conceitual para quem transforma ideias em projetos. Memória e armazenamento pensados para um fluxo criativo exigente.",
    specs: [
      { label: "Memória", value: "64 GB DDR5" },
      { label: "Armazenamento", value: "SSD NVMe 2 TB" },
      { label: "Refrigeração", value: "Liquid cooling 360 mm" },
      { label: "Perfil", value: "Criação / produtividade" },
    ],
  },
  {
    id: "gpu",
    name: "VOLT Graphics X",
    category: "Hardware",
    tag: "EXPLORE CADA FRAME",
    price: 3490,
    image: "gpu.webp",
    imageClass: "product-image-wide product-image-photo",
    description:
      "Gráficos com presença. Uma placa conceitual de três ventoinhas para compor uma máquina equilibrada, do primeiro frame ao render final.",
    specs: [
      { label: "Refrigeração", value: "Três ventoinhas" },
      { label: "Design", value: "Backplate metálico" },
      { label: "Aplicação", value: "Jogos e criação" },
      { label: "Modelo final", value: "Definido no orçamento" },
    ],
  },
  {
    id: "cpu",
    name: "VOLT Core X",
    category: "Hardware",
    tag: "O CENTRO DE TUDO",
    price: 1790,
    image: "cpu.svg",
    description:
      "O coração de uma configuração equilibrada. Conceito de processador para jogos, criação e os projetos que ainda estão por vir.",
    specs: [
      { label: "Categoria", value: "Processador desktop" },
      { label: "Aplicação", value: "Gaming e multitarefa" },
      { label: "Plataforma", value: "Sob configuração" },
      { label: "Compatibilidade", value: "A verificar no projeto" },
    ],
  },
  {
    id: "keyboard",
    name: "VOLT K75",
    category: "Periféricos",
    tag: "CADA TOQUE CONTA",
    price: 649,
    image: "keyboard.webp",
    imageClass: "product-image-wide product-image-photo",
    description:
      "Menos espaço ocupado. Mais controle em cada toque. Um teclado mecânico conceitual com formato compacto e iluminação de personalidade.",
    specs: [
      { label: "Formato", value: "Compacto 75%" },
      { label: "Mecanismo", value: "Mecânico" },
      { label: "Iluminação", value: "LED configurável" },
      { label: "Layout e switches", value: "Sob escolha" },
    ],
  },
  {
    id: "headset",
    name: "VOLT Audio H1",
    category: "Periféricos",
    tag: "ENTRE NO JOGO",
    price: 479,
    image: "headset.webp",
    imageClass: "product-image-photo",
    description:
      "Uma nova forma de entrar na partida. Headset conceitual com microfone e acabamento acolchoado para acompanhar seu setup.",
    specs: [
      { label: "Formato", value: "Over-ear" },
      { label: "Microfone", value: "Haste integrada" },
      { label: "Almofadas", value: "Acabamento acolchoado" },
      { label: "Conexão final", value: "Sob escolha" },
    ],
  },
  {
    id: "controller",
    name: "VOLT Play",
    category: "Consoles",
    tag: "OUTROS MUNDOS ESPERAM",
    price: 399,
    image: "controller.webp",
    imageClass: "product-image-photo",
    description:
      "O próximo mundo, nas suas mãos. Controle conceitual para completar sua estação de jogos com um design de presença.",
    specs: [
      { label: "Formato", value: "Controle ergonômico" },
      { label: "Comandos", value: "Dois analógicos" },
      { label: "Categoria", value: "Acessório para jogos" },
      { label: "Compatibilidade", value: "A confirmar por modelo" },
    ],
  },
  {
    id: "monitor",
    name: "VOLT Vision 27",
    category: "Monitores",
    tag: "AMPLIE SEU UNIVERSO",
    price: 1890,
    image: "monitor.svg",
    description:
      "Mais espaço para cada detalhe. Um monitor conceitual de 27 polegadas que coloca seu jogo, suas ideias e seu trabalho em primeiro plano.",
    specs: [
      { label: "Tela", value: "27 polegadas" },
      { label: "Perfil", value: "Gaming / criação" },
      { label: "Design", value: "Bordas reduzidas" },
      { label: "Resolução e painel", value: "Definidos no orçamento" },
    ],
  },
];

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
export const formatPrice = (value: number) => currency.format(value);
