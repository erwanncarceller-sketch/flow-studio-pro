"use client";
import type { FormEvent, KeyboardEvent } from "react";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice, getCategory } from "@/content/products";
import { searchProducts } from "@/content/search";

const MAX_SUGGESTIONS = 6;
const INPUT_ID = "site-search-input";
const LIST_ID = "site-search-listbox";
const FORM_ID = "site-search-form";

type Option = { id: string; href: string; label: string; meta?: string; price?: string };

/**
 * Barre de recherche de l'en-tête : liste de suggestions accessible (motif combobox ARIA 1.2).
 * Flèches pour parcourir, Entrée pour ouvrir, Échap pour fermer. Sans sélection, Entrée ouvre la boutique filtrée.
 * Sur mobile, la barre se déplie depuis un bouton loupe pour ne pas alourdir l'en-tête.
 */
export function SiteSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = query.trim();
  const results = useMemo(() => searchProducts(query), [query]);
  const options: Option[] = useMemo(() => {
    const list: Option[] = results.slice(0, MAX_SUGGESTIONS).map((product) => ({
      id: product.slug,
      href: `/boutique/${product.slug}`,
      label: product.name,
      meta: getCategory(product.category).label,
      price: formatPrice(product.priceCents)
    }));
    if (results.length > 0) {
      list.push({
        id: "tous",
        href: `/boutique?q=${encodeURIComponent(trimmed)}`,
        label: results.length > 1 ? `Voir les ${results.length} résultats dans la boutique` : "Voir le résultat dans la boutique"
      });
    }
    return list;
  }, [results, trimmed]);

  const expanded = open && trimmed.length > 0 && options.length > 0;
  const activeId = expanded && active >= 0 ? `${LIST_ID}-${options[active]?.id}` : undefined;

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    setPanel(false);
    setQuery("");
    inputRef.current?.blur();
    router.push(href);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (expanded && active >= 0) return go(options[active].href);
    go(trimmed ? `/boutique?q=${encodeURIComponent(trimmed)}` : "/boutique");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (options.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + options.length + (index < 0 && step < 0 ? 1 : 0)) % options.length);
    } else if (event.key === "Escape") {
      if (expanded) {
        event.preventDefault();
        setOpen(false);
        setActive(-1);
      } else if (query) {
        setQuery("");
      } else {
        setPanel(false);
      }
    }
  }

  return (
    <div
      className="shop-search"
      data-open={panel ? "" : undefined}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <button
        className="shop-search__toggle"
        type="button"
        aria-expanded={panel}
        aria-controls={FORM_ID}
        onClick={() => {
          setPanel((value) => !value);
          window.requestAnimationFrame(() => inputRef.current?.focus());
        }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="sr-only">Rechercher</span>
      </button>
      <form id={FORM_ID} className="shop-search__form" role="search" aria-label="Rechercher un produit" action="/boutique" onSubmit={onSubmit}>
        <div className="shop-search__field">
          <label htmlFor={INPUT_ID} className="sr-only">Rechercher un produit</label>
          <svg className="shop-search__icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            id={INPUT_ID}
            name="q"
            type="search"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            placeholder="Rechercher…"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={LIST_ID}
            aria-activedescendant={activeId}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          <ul id={LIST_ID} className="shop-search__list" role="listbox" aria-label="Suggestions" hidden={!expanded}>
            {options.map((option, index) => (
              <li
                key={option.id}
                id={`${LIST_ID}-${option.id}`}
                role="option"
                aria-selected={index === active}
                className={option.price ? "shop-search__option" : "shop-search__option shop-search__option--all"}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(option.href)}
              >
                <span className="shop-search__label">{option.label}</span>
                {option.meta ? <span className="shop-search__meta">{option.meta}</span> : null}
                {option.price ? <span className="shop-search__price">{option.price}</span> : null}
              </li>
            ))}
          </ul>
          {open && trimmed.length > 0 && results.length === 0 ? (
            <p className="shop-search__empty">Aucun produit pour « {trimmed} ».</p>
          ) : null}
        </div>
        <p className="sr-only" role="status">
          {trimmed.length > 0 ? (results.length > 0 ? `${results.length} ${results.length > 1 ? "résultats" : "résultat"}` : "Aucun résultat") : ""}
        </p>
      </form>
    </div>
  );
}
