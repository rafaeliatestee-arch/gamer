import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  AudioLines,
  Check,
  ChevronDown,
  Cpu,
  Gamepad2,
  Layers3,
  Menu,
  Monitor,
  Mouse,
  Plus,
  Rotate3D,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";
import {
  Catalog,
  ProductDialog,
  QuoteDrawer,
  useSelection,
} from "./components/Commerce";
import { products } from "./catalog";
import type { Product } from "./catalog";

gsap.registerPlugin(ScrollTrigger, Flip);
const RigScene = lazy(() => import("./components/RigScene"));
const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;

function Logo({
  footer = false,
  onClick,
}: {
  footer?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      className={`logo ${footer ? "logo-footer" : ""}`}
      href="#inicio"
      aria-label="VOLT — início"
      onClick={onClick}
    >
      <svg viewBox="0 0 36 40" aria-hidden="true">
        <path d="M23 1 3 23h14l-3 16L35 14H21z" fill="currentColor" />
      </svg>
      <span>
        VOLT<sup>®</sup>
      </span>
    </a>
  );
}

function Eyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <div className={`eyebrow ${light ? "eyebrow-light" : ""}`}>
      <span className="eyebrow-mark" aria-hidden="true" />
      {children}
    </div>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function RigFallback() {
  return (
    <img
      className="rig-placeholder"
      src={asset("pc.svg")}
      alt="Computador conceitual VOLT com iluminação laranja"
      fetchPriority="high"
    />
  );
}

const chapters = [
  {
    title: (
      <>
        Muito além <br />
        da <em>superfície.</em>
      </>
    ),
    kicker: "A MÁQUINA",
    text: "Design que chama atenção. Engenharia que faz a diferença. Conheça o que existe por dentro do VOLT Apex.",
    icon: Layers3,
  },
  {
    title: (
      <>
        Espaço para <br />
        <em>ir além.</em>
      </>
    ),
    kicker: "A ESTRUTURA",
    text: "Uma arquitetura aberta, com cada componente no seu lugar. O caminho para o próximo upgrade já está aqui.",
    icon: Cpu,
  },
  {
    title: (
      <>
        Cada peça. <br />
        Um <em>propósito.</em>
      </>
    ),
    kicker: "OS COMPONENTES",
    text: "Processamento, gráficos e refrigeração trabalhando juntos. Explore as camadas que dão vida ao seu setup.",
    icon: SlidersHorizontal,
  },
  {
    title: (
      <>
        É aqui que <br />
        <em>tudo conecta.</em>
      </>
    ),
    kicker: "O SEU PRÓXIMO NÍVEL",
    text: "Agora imagine essa potência na sua mesa. Continue para encontrar o equipamento que combina com você.",
    icon: Zap,
  },
];

function Engineering({ reduced }: { reduced: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [manual, setManual] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const active = manual ?? Math.min(3, Math.floor(progress * 4));
  const chapter = chapters[active];
  const Icon = chapter.icon;
  const exploded =
    manual !== null
      ? [0, 0.42, 1, 0.18][manual]
      : progress < 0.66
        ? progress / 0.66
        : 1 - ((progress - 0.66) / 0.34) * 0.85;

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setEnabled(true);
      },
      { rootMargin: "650px" },
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
      () => {
        if (reduced) return;
        ScrollTrigger.create({
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            setProgress(self.progress);
            setManual(null);
          },
        });
      },
    );
    return () => mm.revert();
  }, [reduced]);

  return (
    <section
      ref={section}
      className={`engineering ${reduced ? "engineering-static" : ""}`}
      id="engenharia"
      aria-labelledby="engineering-title"
    >
      <div className="engineering-sticky">
        <div className="section-shell engineering-top">
          <Eyebrow>POR DENTRO DA POTÊNCIA</Eyebrow>
          <span className="meta">PROJETADO PARA IR ALÉM</span>
        </div>
        <div className="engineering-ghost" aria-hidden="true">
          INSIDE
        </div>
        <div className="section-shell engineering-layout">
          <div className="engineering-copy">
            <span className="chapter-label">
              <Icon size={17} />
              {chapter.kicker}
            </span>
            <h2 id="engineering-title" key={active}>
              {chapter.title}
            </h2>
            <p>{chapter.text}</p>
            <div
              className="chapter-tabs"
              aria-label="Explorar partes do computador"
            >
              {chapters.map((item, i) => (
                <button
                  key={item.kicker}
                  aria-label={item.kicker}
                  aria-pressed={active === i}
                  onClick={() => setManual(i)}
                >
                  <span />
                  {i === active && <span className="sr-only">Selecionado</span>}
                </button>
              ))}
            </div>
            <span className="engineering-hint">
              <Mouse size={16} />
              Role ou selecione uma etapa
            </span>
          </div>
          <div className="engineering-stage">
            {enabled ? (
              <Suspense fallback={<RigFallback />}>
                <RigScene
                  progress={Math.max(0, Math.min(1, exploded))}
                  interactive
                  reducedMotion={reduced}
                />
              </Suspense>
            ) : (
              <RigFallback />
            )}
            <span
              className={`component-label component-gpu ${exploded > 0.45 ? "is-visible" : ""}`}
            >
              GRÁFICOS
              <span />
            </span>
            <span
              className={`component-label component-ram ${exploded > 0.45 ? "is-visible" : ""}`}
            >
              MEMÓRIA
              <span />
            </span>
            <div className="stage-note">
              <Rotate3D size={16} />
              <span>Explore os componentes</span>
            </div>
          </div>
        </div>
        <div className="section-shell engineering-bottom">
          <span>VOLT APEX / POR DENTRO DO DESIGN</span>
          <div className="engineering-progress">
            <span style={{ transform: `scaleX(${(active + 1) / 4})` }} />
          </div>
          <span>ENGINEERED FOR MORE.</span>
        </div>
      </div>
    </section>
  );
}

const universes = [
  {
    name: "PCs gamer",
    filter: "PCs",
    word: "POWER",
    text: "O centro do seu universo.",
    image: "pc.svg",
    cls: "universe-pc",
    icon: Cpu,
  },
  {
    name: "Consoles",
    filter: "Consoles",
    word: "PLAY",
    text: "Entre em outros mundos.",
    image: "controller.webp",
    cls: "universe-console",
    icon: Gamepad2,
  },
  {
    name: "Hardware",
    filter: "Hardware",
    word: "CORE",
    text: "Seu próximo salto de potência.",
    image: "gpu.webp",
    cls: "universe-gpu",
    icon: Layers3,
  },
  {
    name: "Periféricos",
    filter: "Periféricos",
    word: "CONTROL",
    text: "Sinta cada movimento.",
    image: "keyboard.webp",
    cls: "universe-keyboard",
    icon: Mouse,
  },
  {
    name: "Monitores",
    filter: "Monitores",
    word: "VISION",
    text: "Uma nova perspectiva.",
    image: "monitor.svg",
    cls: "universe-monitor",
    icon: Monitor,
  },
];

function Universes({
  onSelect,
  reduced,
}: {
  onSelect: (category: string) => void;
  reduced: boolean;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  function move(direction: number) {
    if (!rail.current) return;
    rail.current.scrollBy({
      left: direction * rail.current.clientWidth * 0.72,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return (
    <section
      className="universes section-space"
      id="universo"
      aria-labelledby="universe-title"
    >
      <div className="section-shell section-heading" data-reveal>
        <div>
          <Eyebrow>ESCOLHA SEU UNIVERSO</Eyebrow>
          <h2 id="universe-title">
            O que move <em>você?</em>
          </h2>
        </div>
        <p>
          Do primeiro upgrade ao setup dos sonhos.
          <br />A próxima jogada é sua.
        </p>
      </div>
      <div
        className="universe-rail"
        ref={rail}
        onScroll={() => {
          if (rail.current)
            setPosition(
              rail.current.scrollLeft /
                Math.max(
                  1,
                  rail.current.scrollWidth - rail.current.clientWidth,
                ),
            );
        }}
      >
        {universes.map((item) => (
          <button
            key={item.filter}
            className={`universe-card ${item.cls}`}
            onClick={() => onSelect(item.filter)}
            aria-label={`Explorar ${item.name}`}
          >
            <div className="universe-category">
              <item.icon size={17} />
              <span>{item.name}</span>
              <Plus size={20} className="category-plus" />
            </div>
            <span className="universe-word" aria-hidden="true">
              {item.word}
            </span>
            <img
              src={asset(item.image)}
              alt=""
              loading="lazy"
              onError={(e) => {
                const fallback =
                  item.filter === "Consoles"
                    ? "console.svg"
                    : item.filter === "Hardware"
                      ? "gpu.svg"
                      : "keyboard.svg";
                e.currentTarget.onerror = null;
                e.currentTarget.src = asset(fallback);
              }}
            />
            <div className="universe-foot">
              <h3>
                {item.name}
                <span>.</span>
              </h3>
              <p>{item.text}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="section-shell universe-controls">
        <span>DESLIZE. DESCUBRA. ESCOLHA.</span>
        <div className="universe-scroll">
          <i style={{ left: `${position * 72}%` }} />
        </div>
        <div>
          <button
            aria-label="Categorias anteriores"
            disabled={position < 0.01}
            onClick={() => move(-1)}
          >
            <ChevronDown className="chevron-left" size={20} />
          </button>
          <button
            aria-label="Próximas categorias"
            disabled={position > 0.99}
            onClick={() => move(1)}
          >
            <ChevronDown className="chevron-right" size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}

function GpuFeature({ onExplore }: { onExplore: () => void }) {
  return (
    <section className="gpu-feature" aria-labelledby="gpu-title">
      <div className="gpu-wash" />
      <div className="section-shell gpu-content">
        <div className="gpu-heading" data-reveal>
          <Eyebrow>ENXERGUE O EXTRAORDINÁRIO</Eyebrow>
          <h2 id="gpu-title">
            MAIS QUE
            <br />
            <em>FRAMES.</em>
          </h2>
        </div>
        <div className="gpu-visual">
          <span aria-hidden="true">BEYOND</span>
          <img
            data-parallax
            src={asset("gpu.webp")}
            alt="Placa de vídeo conceitual VOLT com três ventoinhas e acabamento em metal escuro"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = asset("gpu.svg");
            }}
          />
        </div>
        <div className="gpu-bottom">
          <div>
            <span className="meta">VOLT GRAPHICS CONCEPT</span>
            <p>
              O detalhe que transforma
              <br />
              toda a experiência.
            </p>
          </div>
          <button className="btn btn-primary magnetic" onClick={onExplore}>
            Encontre seu upgrade
            <Plus size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

const setupProfiles = [
  {
    id: "competitive",
    label: "Competitive",
    kicker: "FOCO NO JOGO",
    title: "Cada instante conta.",
    desc: "Uma configuração pensada para resposta rápida, precisão e foco no que importa: a próxima partida.",
    specs: [
      ["Foco", "Competitivo"],
      ["Perfil", "Resposta rápida"],
      ["Estética", "Black + Orange"],
    ],
    color: "#ff5a24",
    product: "pc-apex",
  },
  {
    id: "creator",
    label: "Creator",
    kicker: "ESPAÇO PARA CRIAR",
    title: "Suas ideias, sem pausa.",
    desc: "Uma estação para editar, transmitir e transformar ideias em projetos. Mais espaço para fazer acontecer.",
    specs: [
      ["Foco", "Criação"],
      ["Perfil", "Multitarefa"],
      ["Estética", "Graphite Studio"],
    ],
    color: "#d4a57c",
    product: "pc-studio",
  },
  {
    id: "ultimate",
    label: "Ultimate",
    kicker: "SEM CONCESSÕES",
    title: "Viva o próximo nível.",
    desc: "Uma experiência completa, dos gráficos imersivos aos detalhes do seu espaço. Tudo pensado em conjunto.",
    specs: [
      ["Foco", "Imersão"],
      ["Perfil", "Experiência completa"],
      ["Estética", "VOLT Signature"],
    ],
    color: "#ff5a24",
    product: "pc-apex",
  },
];

function Setup({
  onAdd,
  reduced,
}: {
  onAdd: (id: string) => void;
  reduced: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const [added, setAdded] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const profile = setupProfiles[selected];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function change(index: number) {
    setSelected(index);
    setAdded(false);
    if (!reduced && body.current)
      gsap.fromTo(
        body.current,
        { opacity: 0.35, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
      );
  }
  return (
    <section
      className="setup-section section-shell section-space"
      id="setup"
      aria-labelledby="setup-title"
      style={{ "--setup-color": profile.color } as CSSProperties}
    >
      <div className="section-heading" data-reveal>
        <div>
          <Eyebrow>FEITO PARA O SEU ESTILO</Eyebrow>
          <h2 id="setup-title">
            Seu jogo. <em>Suas regras.</em>
          </h2>
        </div>
        <p>
          Não existe um setup igual ao seu.
          <br />
          Encontre o seu ponto de partida.
        </p>
      </div>
      <div className="setup-tabs" role="tablist" aria-label="Perfis de setup">
        {setupProfiles.map((item, i) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={selected === i}
            aria-controls="setup-panel"
            id={`setup-tab-${i}`}
            tabIndex={selected === i ? 0 : -1}
            onClick={() => change(i)}
            onKeyDown={(e) => {
              if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? 2
                      : (selected + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                change(next);
                document.getElementById(`setup-tab-${next}`)?.focus();
              }
            }}
          >
            <span>
              {i === 0 ? (
                <Gamepad2 size={18} />
              ) : i === 1 ? (
                <Layers3 size={18} />
              ) : (
                <Sparkles size={18} />
              )}
            </span>
            {item.label}
            <small>{item.kicker}</small>
          </button>
        ))}
      </div>
      <div
        className={`setup-panel setup-${profile.id}`}
        id="setup-panel"
        role="tabpanel"
        aria-labelledby={`setup-tab-${selected}`}
        ref={body}
      >
        <div className="setup-picture">
          <img
            src={asset("setup.webp")}
            alt="Estação gamer conceitual com monitor panorâmico, teclado e computador iluminado em laranja"
            loading="lazy"
          />
          <span className="setup-picture-label">
            <Zap size={14} />
            VOLT / {profile.label.toUpperCase()}
          </span>
          <div className="setup-image-caption">SEU ESPAÇO. SUA IDENTIDADE.</div>
        </div>
        <div className="setup-info">
          <span className="meta">{profile.kicker}</span>
          <h3>{profile.title}</h3>
          <p>{profile.desc}</p>
          <dl>
            {profile.specs.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button
            className="btn btn-primary"
            onClick={() => {
              onAdd(profile.product);
              setAdded(true);
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => setAdded(false), 2500);
            }}
          >
            {added ? "Adicionado à seleção" : "Quero um setup assim"}
            {added ? <Check size={18} /> : <Plus size={18} />}
          </button>
          <span className="setup-footnote">
            Adiciona o PC deste perfil ao orçamento ilustrativo.
          </span>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const questions = [
    [
      "Como monto meu orçamento?",
      "Explore o catálogo, adicione os produtos à sua seleção e ajuste as quantidades. No painel “Minha seleção”, você pode copiar ou baixar a lista completa. Nenhuma compra é realizada.",
    ],
    [
      "Posso personalizar meu setup?",
      "Sim. Os perfis Competitive, Creator e Ultimate são pontos de partida. Você pode combinar os produtos do catálogo na sua seleção e montar uma lista que reflita seu estilo. A compatibilidade de componentes deve ser validada antes de uma compra real.",
    ],
    [
      "Os produtos e preços são reais?",
      "A VOLT é uma marca conceitual criada para demonstrar design e desenvolvimento web. As imagens, configurações e os valores deste site são ilustrativos; não há estoque, atendimento comercial ou processamento de pagamentos.",
    ],
  ];
  return (
    <section className="faq section-shell" aria-labelledby="faq-title">
      <div>
        <Eyebrow>SEM COMPLICAÇÃO</Eyebrow>
        <h2 id="faq-title">
          Antes do <br />
          <em>próximo passo.</em>
        </h2>
      </div>
      <div className="faq-list">
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus size={20} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const reducedSystem = useReducedMotion();
  const [motionOff, setMotionOff] = useState(false);
  const reduced = reducedSystem || motionOff;
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [activeCategory, setCategory] = useState("Todos");
  const [toast, setToast] = useState("");
  const selection = useSelection();
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileMenuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
      anchors: { offset: -90 },
      prevent: (node) => node.hasAttribute("data-lenis-prevent"),
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    const modalOpen = bagOpen || !!product || menuOpen;
    if (modalOpen) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [bagOpen, product, menuOpen, reduced]);

  useEffect(() => {
    const dialog = mobileMenuRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) dialog.showModal();
    if (!menuOpen && dialog.open) dialog.close();
    if (menuOpen) {
      const overflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = overflow;
      };
    }
  }, [menuOpen]);

  useEffect(() => {
    const context = gsap.context(() => {
      if (!reduced) {
        gsap.from(".hero-title-line > span", {
          yPercent: 110,
          rotate: 3,
          duration: 1.1,
          stagger: 0.12,
          ease: "power4.out",
          delay: 0.12,
        });
        gsap.from(".hero-intro", {
          y: 24,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          delay: 0.5,
          ease: "power3.out",
        });
        gsap.from(".hero-stage", {
          opacity: 0,
          scale: 0.93,
          duration: 1.5,
          ease: "power3.out",
          delay: 0.25,
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, {
            y: 35,
            opacity: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          });
        });
        const mm = gsap.matchMedia();
        mm.add("(min-width: 900px)", () => {
          gsap.to(".hero-stage", {
            y: 100,
            rotate: 3,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
          gsap.fromTo(
            "[data-parallax]",
            { yPercent: 8, rotate: -9, scale: 0.88 },
            {
              yPercent: -10,
              rotate: 1,
              scale: 1.12,
              ease: "none",
              scrollTrigger: {
                trigger: ".gpu-feature",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            },
          );
        });
      }
      gsap.to(".page-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
      });
    }, root);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => context.revert();
  }, [reduced]);

  useEffect(() => {
    if (
      reduced ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    const buttons =
      root.current?.querySelectorAll<HTMLElement>(".magnetic") ?? [];
    const cleanups: Array<() => void> = [];
    buttons.forEach((button) => {
      const move = (event: MouseEvent) => {
        const r = button.getBoundingClientRect();
        gsap.to(button, {
          x: (event.clientX - r.left - r.width / 2) * 0.12,
          y: (event.clientY - r.top - r.height / 2) * 0.18,
          duration: 0.35,
          ease: "power2.out",
        });
      };
      const leave = () =>
        gsap.to(button, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: "elastic.out(1,.4)",
        });
      button.addEventListener("mousemove", move);
      button.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        button.removeEventListener("mousemove", move);
        button.removeEventListener("mouseleave", leave);
        gsap.set(button, { x: 0, y: 0 });
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [reduced]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    let refreshTimer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      }, 180);
    });
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      clearTimeout(refreshTimer);
    };
  }, []);

  function add(id: string) {
    selection.add(id);
    const item = products.find((p) => p.id === id);
    setToast(`${item?.name ?? "Produto"} adicionado à seleção`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }
  function chooseCategory(category: string) {
    setCategory(category);
    const target = document.getElementById("produtos");
    if (lenisRef.current && target)
      lenisRef.current.scrollTo(target, { offset: -90 });
    else target?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  }
  const nav = (
    <>
      <a href="#engenharia" onClick={() => setMenuOpen(false)}>
        Hardware
      </a>
      <a href="#universo" onClick={() => setMenuOpen(false)}>
        Universo VOLT
      </a>
      <a href="#produtos" onClick={() => setMenuOpen(false)}>
        Produtos
      </a>
      <a href="#setup" onClick={() => setMenuOpen(false)}>
        Seu setup
      </a>
    </>
  );

  return (
    <div ref={root}>
      <a className="skip-link" href="#produtos">
        Pular para os produtos
      </a>
      <div className="page-progress" aria-hidden="true" />
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Navegação principal">
            {nav}
          </nav>
          <div className="header-actions">
            <button
              className="bag-toggle"
              aria-label={`Abrir minha seleção, ${selection.count} itens`}
              onClick={() => setBagOpen(true)}
            >
              <ShoppingBag size={20} />
              <span>{selection.count}</span>
            </button>
            <a className="header-cta" href="#setup">
              Monte seu setup
              <Plus size={16} />
            </a>
            <button
              className="mobile-menu-toggle icon-button"
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>
      <dialog
        className="mobile-menu"
        ref={mobileMenuRef}
        onCancel={() => setMenuOpen(false)}
        onClose={() => setMenuOpen(false)}
        data-lenis-prevent
      >
        <div>
          <Logo onClick={() => setMenuOpen(false)} />
          <button
            className="icon-button"
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>
        <nav aria-label="Navegação móvel">{nav}</nav>
        <span className="meta">BEYOND TECHNOLOGY.</span>
      </dialog>
      <main>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero-ambient" aria-hidden="true" />
          <div className="hero-arc" aria-hidden="true" />
          <div className="section-shell hero-inner">
            <div className="hero-copy">
              <div className="hero-intro">
                <Eyebrow>TECNOLOGIA SEM CONCESSÕES</Eyebrow>
              </div>
              <h1 id="hero-title">
                <span className="hero-title-line">
                  <span>POTÊNCIA.</span>
                </span>
                <span className="hero-title-line">
                  <span className="outline-text">SEM</span>
                </span>
                <span className="hero-title-line">
                  <span>
                    LIMITES<span className="orange">.</span>
                  </span>
                </span>
              </h1>
              <p className="hero-description hero-intro">
                O próximo nível não é um lugar.
                <br />É a tecnologia que você escolhe.
              </p>
              <div className="hero-buttons hero-intro">
                <a href="#universo" className="btn btn-primary magnetic">
                  Explore o universo
                  <Plus size={19} />
                </a>
                <a href="#engenharia" className="hero-discover">
                  <span>
                    <ChevronDown size={18} />
                  </span>
                  Descubra a potência
                </a>
              </div>
            </div>
            <div className="hero-stage">
              <span className="hero-stage-word" aria-hidden="true">
                APEX
              </span>
              <div className="hero-rig">
                <Suspense fallback={<RigFallback />}>
                  <RigScene interactive reducedMotion={reduced} />
                </Suspense>
              </div>
              <div className="hero-product-tag">
                <span>VOLT PERFORMANCE SERIES</span>
                <strong>
                  APEX BLACK<span className="orange">.</span>
                </strong>
                <button
                  onClick={() =>
                    setProduct(
                      products.find((p) => p.id === "pc-apex") ?? products[0],
                    )
                  }
                >
                  Explore a máquina
                  <Plus size={15} />
                </button>
              </div>
              <div className="hero-object-note">
                <span className="orange">DESIGN</span>
                <span>QUE VOCÊ SENTE.</span>
              </div>
            </div>
          </div>
          <div className="section-shell hero-bottom">
            <a href="#engenharia">
              <Mouse size={19} />
              ROLE PARA EXPLORAR
            </a>
            <span className="hero-bottom-line" />
            <span>
              BUILT FOR THE <strong>NEXT LEVEL.</strong>
            </span>
          </div>
        </section>
        <div className="brand-marquee" aria-hidden="true">
          <div>
            {[0, 1, 2].map((i) => (
              <span key={i}>
                HARDWARE <i>✳</i> GAMING <i>✳</i> PERFORMANCE <i>✳</i> NEXT
                LEVEL <i>✳</i>{" "}
              </span>
            ))}
          </div>
        </div>
        <Engineering reduced={reduced} />
        <Universes onSelect={chooseCategory} reduced={reduced} />
        <GpuFeature onExplore={() => chooseCategory("Hardware")} />
        <section
          className="section-shell section-space catalog-section"
          id="produtos"
          aria-labelledby="catalog-title"
        >
          <div className="section-heading" data-reveal>
            <div>
              <Eyebrow>A SUA PRÓXIMA ESCOLHA</Eyebrow>
              <h2 id="catalog-title">
                Dê um <em>upgrade.</em>
              </h2>
            </div>
            <p>
              Encontre o que falta no seu setup.
              <br />
              Explore. Combine. Faça do seu jeito.
            </p>
          </div>
          <Catalog
            onAdd={add}
            onInspect={setProduct}
            activeCategory={activeCategory}
            onCategoryChange={setCategory}
          />
        </section>
        <Setup onAdd={add} reduced={reduced} />
        <section
          className="volt-values section-shell"
          id="sobre"
          aria-labelledby="values-title"
        >
          <div className="values-intro" data-reveal>
            <Eyebrow>O JEITO VOLT</Eyebrow>
            <h2 id="values-title">
              Tecnologia com
              <br />
              <em>personalidade.</em>
            </h2>
            <p>
              Mais que uma lista de componentes.
              <br />
              Um universo de possibilidades.
            </p>
          </div>
          <div className="values-list">
            <article data-reveal>
              <Cpu size={26} />
              <div>
                <h3>Configurações com propósito</h3>
                <p>Um ponto de partida para cada objetivo, de jogar a criar.</p>
              </div>
            </article>
            <article data-reveal>
              <SlidersHorizontal size={26} />
              <div>
                <h3>Sua escolha, em cada detalhe</h3>
                <p>
                  Explore possibilidades e crie uma seleção com a sua
                  identidade.
                </p>
              </div>
            </article>
            <article data-reveal>
              <AudioLines size={26} />
              <div>
                <h3>Uma experiência completa</h3>
                <p>
                  Imagem, som e controle em sintonia com o seu próximo nível.
                </p>
              </div>
            </article>
          </div>
        </section>
        <FAQ />
        <section className="final-cta" id="contato">
          <div className="final-cta-light" />
          <div className="section-shell">
            <Eyebrow>BEYOND TECHNOLOGY</Eyebrow>
            <h2 data-reveal>
              O FUTURO
              <br />
              NÃO <span>ESPERA.</span>
            </h2>
            <div className="final-cta-bottom">
              <p>
                Seu próximo upgrade começa
                <br />
                com uma escolha.
              </p>
              <button
                className="btn btn-dark magnetic"
                onClick={() => setBagOpen(true)}
              >
                Monte sua seleção
                <Plus size={20} />
              </button>
            </div>
          </div>
          <span className="cta-ghost" aria-hidden="true">
            VOLT
          </span>
        </section>
      </main>
      <footer className="site-footer section-shell">
        <div className="footer-main">
          <div>
            <Logo footer />
            <p>
              BEYOND TECHNOLOGY.
              <br />
              Para quem nasceu para ir além.
            </p>
          </div>
          <div className="footer-links">
            <a href="#engenharia">Hardware</a>
            <a href="#universo">Universo VOLT</a>
            <a href="#produtos">Produtos</a>
            <a href="#setup">Seu setup</a>
          </div>
          <div className="footer-about">
            <span>CRIADO POR RAFAEL MENEZES</span>
            <a
              href="https://github.com/rafaeliatestee-arch/gamer"
              target="_blank"
              rel="noreferrer"
            >
              Conheça o projeto no GitHub
            </a>
            <button
              aria-pressed={reduced}
              onClick={() => setMotionOff((value) => !value)}
              disabled={reducedSystem}
            >
              {reduced ? "Movimento reduzido" : "Reduzir animações"}
              <span className={reduced ? "toggle-on" : ""}>
                <i />
              </span>
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 VOLT · Projeto conceitual de portfólio.</p>
          <p>
            Imagens, produtos e valores ilustrativos. Sem vendas ou cobranças.
          </p>
        </div>
      </footer>
      <ProductDialog
        product={product}
        onClose={() => setProduct(null)}
        onAdd={add}
      />
      <QuoteDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={selection.items}
        onChange={selection.change}
        onClear={selection.clear}
      />
      <div
        className={`toast ${toast ? "toast-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Check size={18} />
        <span>{toast}</span>
        <button
          onClick={() => {
            setBagOpen(true);
            setToast("");
          }}
        >
          Ver seleção
        </button>
      </div>
    </div>
  );
}
