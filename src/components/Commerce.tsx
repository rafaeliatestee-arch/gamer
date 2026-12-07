import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import type { MouseEvent, RefObject } from "react";
import {
  Check,
  Copy,
  Download,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { categories, formatPrice, products } from "../catalog";
import type { Product } from "../catalog";
import "../commerce.css";

type Selection = Record<string, number>;
const STORAGE_KEY = "volt-selection-v2";
const MAX_QUANTITY = 99;
const productIds = new Set(products.map((product) => product.id));
const asset = (filename: string) =>
  `${import.meta.env.BASE_URL}assets/${filename}`;

function readSelection(): Selection {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "{}",
    );
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([id, quantity]) =>
          productIds.has(id) &&
          Number.isInteger(quantity) &&
          (quantity as number) > 0 &&
          (quantity as number) <= MAX_QUANTITY,
      ),
    );
  } catch {
    return {};
  }
}

export function useSelection() {
  const [items, setItems] = useState<Selection>(readSelection);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* The selection remains usable when storage is unavailable. */
    }
  }, [items]);
  const add = useCallback((id: string) => {
    if (!productIds.has(id)) return;
    setItems((previous) => ({
      ...previous,
      [id]: Math.min(MAX_QUANTITY, (previous[id] ?? 0) + 1),
    }));
  }, []);
  const change = useCallback((id: string, quantity: number) => {
    if (!productIds.has(id) || !Number.isFinite(quantity)) return;
    setItems((previous) => {
      const next = { ...previous };
      const bounded = Math.max(0, Math.min(MAX_QUANTITY, Math.floor(quantity)));
      if (bounded) next[id] = bounded;
      else delete next[id];
      return next;
    });
  }, []);
  const clear = useCallback(() => setItems({}), []);
  const count = Object.values(items).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  const total = products.reduce(
    (sum, product) => sum + product.price * (items[product.id] ?? 0),
    0,
  );
  return { items, add, change, clear, count, total };
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

type CatalogProps = {
  onAdd: (id: string) => void;
  onInspect: (product: Product) => void;
  activeCategory: string;
  onCategoryChange: (category: string) => void;
};

export function Catalog({
  onAdd,
  onInspect,
  activeCategory,
  onCategoryChange,
}: CatalogProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("selection");
  const searchId = useId();
  const sortId = useId();
  const grid = useRef<HTMLDivElement>(null);
  const previousLayout = useRef<ReturnType<typeof Flip.getState> | null>(null);
  function captureLayout() {
    if (document.documentElement.dataset.motion === "reduced" || !grid.current)
      return;
    previousLayout.current = Flip.getState(
      grid.current.querySelectorAll(".product-card"),
    );
  }
  const visible = useMemo(() => {
    const words = normalize(query).trim().split(/\s+/).filter(Boolean);
    const matches = products.filter(
      (product) =>
        (activeCategory === "Todos" || product.category === activeCategory) &&
        words.every((word) =>
          normalize(
            `${product.name} ${product.category} ${product.description} ${product.specs.map((spec) => spec.value).join(" ")}`,
          ).includes(word),
        ),
    );
    if (sort === "price-asc") matches.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") matches.sort((a, b) => b.price - a.price);
    return matches;
  }, [activeCategory, query, sort]);

  useLayoutEffect(() => {
    if (!previousLayout.current || !grid.current) return;
    const animation = Flip.from(previousLayout.current, {
      targets: grid.current.querySelectorAll(".product-card"),
      duration: 0.48,
      ease: "power3.out",
      stagger: 0.035,
      scale: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.35 },
        ),
    });
    previousLayout.current = null;
    return () => {
      animation.kill();
    };
  }, [visible]);

  function addProduct(product: Product) {
    onAdd(product.id);
  }

  return (
    <div className="catalog-content">
      <div className="catalog-toolbar">
        <div
          className="catalog-filters"
          role="group"
          aria-label="Categorias de produtos"
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              className={
                activeCategory === category
                  ? "catalog-filter is-active"
                  : "catalog-filter"
              }
              onClick={() => {
                captureLayout();
                onCategoryChange(category);
              }}
            >
              {category}
            </button>
          ))}
        </div>
        <label className="catalog-search" htmlFor={searchId}>
          <Search size={18} aria-hidden="true" />
          <span className="catalog-sr-only">Buscar no catálogo</span>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => {
              captureLayout();
              setQuery(event.target.value);
            }}
            placeholder="Encontre seu upgrade"
            autoComplete="off"
          />
        </label>
      </div>
      <div className="catalog-result-bar">
        <p role="status">
          {visible.length} {visible.length === 1 ? "produto" : "produtos"}
          {query.trim() ? ` para “${query.trim()}”` : " na seleção"}
        </p>
        <label className="catalog-sort" htmlFor={sortId}>
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span className="catalog-sr-only">Ordenar produtos</span>
          <select
            id={sortId}
            value={sort}
            onChange={(event) => {
              captureLayout();
              setSort(event.target.value);
            }}
          >
            <option value="selection">Seleção VOLT</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
          </select>
          <span aria-hidden="true" className="catalog-select-chevron" />
        </label>
      </div>
      <div className="catalog-grid" ref={grid}>
        {visible.map((product) => (
          <article
            className="product-card"
            key={product.id}
            data-flip-id={product.id}
          >
            <button
              type="button"
              className="product-visual"
              onClick={() => onInspect(product)}
              aria-label={`Ver detalhes de ${product.name}`}
            >
              <span className="product-tag">{product.category}</span>
              <img
                className={`product-image ${product.imageClass ?? ""}`}
                src={asset(product.image)}
                alt=""
                loading="lazy"
                decoding="async"
                width="440"
                height="360"
              />
              <span className="product-view">
                Ver detalhes <Plus size={15} aria-hidden="true" />
              </span>
            </button>
            <div className="product-info">
              <p className="product-kicker">{product.tag}</p>
              <h3>
                <button type="button" onClick={() => onInspect(product)}>
                  {product.name}
                </button>
              </h3>
              <div className="product-price-row">
                <span className="product-price">
                  {formatPrice(product.price)}
                </span>
                <button
                  className="product-add"
                  type="button"
                  aria-label={`Adicionar ${product.name} à seleção`}
                  onClick={() => addProduct(product)}
                >
                  <Plus size={20} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="catalog-empty">
          <Search size={28} aria-hidden="true" />
          <h3>Nenhum produto por aqui.</h3>
          <p>Tente outro termo ou explore todas as categorias.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setQuery("");
              onCategoryChange("Todos");
            }}
          >
            Mostrar todos os produtos
          </button>
        </div>
      )}
      <p className="catalog-demo-note">
        Catálogo conceitual. Produtos, configurações e preços ilustrativos.
      </p>
    </div>
  );
}

// Native modal dialogs provide focus trapping and Escape semantics. The shared
// lock also handles a detail dialog and selection drawer being open together.
let modalLocks = 0;
let previousBodyOverflow = "";
function lockDocument() {
  if (modalLocks++ === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  return () => {
    modalLocks = Math.max(0, modalLocks - 1);
    if (modalLocks === 0) document.body.style.overflow = previousBodyOverflow;
  };
}

function useModal(
  dialogRef: RefObject<HTMLDialogElement | null>,
  open: boolean,
) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (!dialog.open) dialog.showModal();
    const unlock = lockDocument();
    return () => {
      if (dialog.open) dialog.close();
      unlock();
      if (previousFocus?.isConnected)
        previousFocus.focus({ preventScroll: true });
    };
  }, [dialogRef, open]);
}

function backdropClose(
  event: MouseEvent<HTMLDialogElement>,
  onClose: () => void,
) {
  if (event.target !== event.currentTarget) return;
  const rect = event.currentTarget.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    onClose();
}

type ProductDialogProps = {
  product: Product | null;
  onClose: () => void;
  onAdd: (id: string) => void;
};

export function ProductDialog({ product, onClose, onAdd }: ProductDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useModal(ref, !!product);
  useEffect(() => {
    setAdded(false);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [product?.id]);
  return (
    <dialog
      ref={ref}
      className="detail-dialog"
      aria-labelledby={headingId}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => backdropClose(event, onClose)}
    >
      {product && (
        <>
          <button
            type="button"
            className="detail-close"
            aria-label="Fechar detalhes"
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
          </button>
          <div className="detail-art">
            <span className="detail-category">{product.category}</span>
            <img
              className={product.imageClass ?? ""}
              src={asset(product.image)}
              alt={`Design conceitual de ${product.name}`}
              width="620"
              height="520"
            />
            <span className="detail-art-label">VOLT / CONCEPT COLLECTION</span>
          </div>
          <div className="detail-body">
            <p className="eyebrow">{product.tag}</p>
            <h2 id={headingId}>
              {product.name}
              <span>.</span>
            </h2>
            <p className="detail-description">{product.description}</p>
            <dl className="detail-specs">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
            <div className="detail-price">
              <span>Valor ilustrativo</span>
              <strong>{formatPrice(product.price)}</strong>
            </div>
            <button
              type="button"
              className="btn detail-add"
              onClick={() => {
                onAdd(product.id);
                setAdded(true);
                if (timer.current) clearTimeout(timer.current);
                timer.current = setTimeout(() => setAdded(false), 2200);
              }}
            >
              {added ? (
                <Check size={18} aria-hidden="true" />
              ) : (
                <Plus size={18} aria-hidden="true" />
              )}
              <span>
                {added ? "Adicionado à seleção" : "Adicionar à seleção"}
              </span>
            </button>
            <p className="detail-note">
              Produto conceitual. A seleção monta um orçamento de demonstração;
              nenhuma compra é realizada.
            </p>
          </div>
        </>
      )}
    </dialog>
  );
}

type QuoteDrawerProps = {
  open: boolean;
  onClose: () => void;
  items: Selection;
  onChange: (id: string, quantity: number) => void;
  onClear: () => void;
};

export function QuoteDrawer({
  open,
  onClose,
  items,
  onChange,
  onClear,
}: QuoteDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [copyState, setCopyState] = useState<
    "idle" | "copied" | "downloaded" | "manual"
  >("idle");
  const [downloadedText, setDownloadedText] = useState("");
  useModal(ref, open);
  const selected = products.filter((product) => items[product.id]);
  const count = selected.reduce((sum, product) => sum + items[product.id], 0);
  const total = selected.reduce(
    (sum, product) => sum + product.price * items[product.id],
    0,
  );
  useEffect(() => {
    setCopyState("idle");
  }, [items, open]);

  function quoteText() {
    return [
      "VOLT — MINHA SELEÇÃO",
      "",
      ...selected.map(
        (product) =>
          `${items[product.id]} × ${product.name} — ${formatPrice(product.price * items[product.id])}`,
      ),
      "",
      `Total ilustrativo: ${formatPrice(total)}`,
      "",
      "Projeto conceitual. Produtos, configurações e valores são demonstrativos.",
      "Gostaria de confirmar modelos, compatibilidade, disponibilidade e valores antes de comprar.",
    ].join("\n");
  }

  function downloadQuote(text = quoteText()) {
    try {
      const url = URL.createObjectURL(
        new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "minha-selecao-volt.txt";
      ref.current?.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setCopyState("downloaded");
    } catch {
      setDownloadedText(text);
      setCopyState("manual");
    }
  }

  async function copyQuote() {
    const text = quoteText();
    try {
      if (!navigator.clipboard?.writeText || !window.isSecureContext) {
        downloadQuote(text);
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      downloadQuote(text);
    }
  }

  return (
    <dialog
      ref={ref}
      className="quote-drawer"
      aria-labelledby={headingId}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => backdropClose(event, onClose)}
    >
      <div className="quote-header">
        <div>
          <p className="eyebrow">MONTE SEU PRÓXIMO NÍVEL</p>
          <h2 id={headingId}>
            Sua seleção<span>.</span>
          </h2>
        </div>
        <button
          className="quote-close"
          type="button"
          onClick={onClose}
          aria-label="Fechar seleção"
        >
          <X size={23} aria-hidden="true" />
        </button>
      </div>
      <div className="quote-content">
        {selected.length ? (
          <>
            <div className="quote-summary">
              <p>
                {count}{" "}
                {count === 1 ? "item selecionado" : "itens selecionados"}
              </p>
              <button className="quote-clear" type="button" onClick={onClear}>
                Limpar seleção
              </button>
            </div>
            <ul className="quote-items">
              {selected.map((product) => (
                <li className="quote-item" key={product.id}>
                  <div className="quote-item-art">
                    <img
                      src={asset(product.image)}
                      alt=""
                      width="100"
                      height="100"
                    />
                  </div>
                  <div className="quote-item-details">
                    <p className="quote-item-category">{product.category}</p>
                    <h3>{product.name}</h3>
                    <p className="quote-item-price">
                      {formatPrice(product.price * items[product.id])}
                    </p>
                    <div className="quote-quantity">
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${product.name}`}
                        onClick={() =>
                          onChange(product.id, items[product.id] - 1)
                        }
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span
                        aria-label={`${items[product.id]} unidades de ${product.name}`}
                      >
                        {items[product.id]}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${product.name}`}
                        disabled={items[product.id] >= MAX_QUANTITY}
                        onClick={() =>
                          onChange(product.id, items[product.id] + 1)
                        }
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <button
                    className="quote-remove"
                    type="button"
                    aria-label={`Remover ${product.name} da seleção`}
                    onClick={() => onChange(product.id, 0)}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="quote-total">
              <span>Total ilustrativo</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <div className="quote-actions">
              <button
                type="button"
                className="btn quote-copy"
                onClick={copyQuote}
              >
                {copyState === "copied" ? (
                  <Check size={18} aria-hidden="true" />
                ) : (
                  <Copy size={18} aria-hidden="true" />
                )}
                {copyState === "copied"
                  ? "Seleção copiada"
                  : "Copiar minha seleção"}
              </button>
              <button
                className="quote-download"
                type="button"
                onClick={() => downloadQuote()}
              >
                <Download size={17} aria-hidden="true" />
                Baixar seleção em texto
              </button>
            </div>
            <p className="quote-feedback" role="status">
              {copyState === "copied"
                ? "Pronto. O resumo está na sua área de transferência."
                : copyState === "downloaded"
                  ? "O download do resumo foi iniciado."
                  : copyState === "manual"
                    ? "Copie o resumo no campo abaixo."
                    : ""}
            </p>
            {copyState === "manual" && (
              <textarea
                className="quote-manual"
                aria-label="Resumo da seleção para copiar"
                readOnly
                value={downloadedText}
                onFocus={(event) => event.currentTarget.select()}
              />
            )}
            <p className="quote-note">
              Esta é uma demonstração de portfólio. Os valores são ilustrativos.
              Sua seleção fica neste navegador; nenhum pedido, pagamento ou
              mensagem é enviado.
            </p>
          </>
        ) : (
          <div className="quote-empty">
            <ShoppingBag size={44} strokeWidth={1} aria-hidden="true" />
            <h3>
              O próximo upgrade
              <br />
              começa com uma escolha.
            </h3>
            <p>
              Explore o catálogo e adicione os produtos que combinam com seu
              setup.
            </p>
            <button
              className="btn"
              type="button"
              onClick={() => {
                onClose();
                document
                  .getElementById("produtos")
                  ?.scrollIntoView({
                    behavior: window.matchMedia(
                      "(prefers-reduced-motion: reduce)",
                    ).matches
                      ? "instant"
                      : "smooth",
                  });
              }}
            >
              Explorar produtos
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
