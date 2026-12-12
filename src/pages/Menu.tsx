
import React, { useMemo, useState, useEffect } from 'react';
import {
  Coffee,
  Search,
  ShoppingBag,
  ShoppingCart,
  Heart,
  X,
  Plus,
  Minus,
  SlidersHorizontal
} from 'lucide-react';

import { useCart } from '../hooks/useCart';
import {
  MenuItem,
  ExtraOption,
  SizeOption,
  MilkOption,
  SugarOption
} from '../types/menu';
import { CartItemOptions } from '../types/cart';
import { getEffectivePrice } from '../lib/menuApi';
import '../components/menu/MenuDiscovery.css';

type GroupName = 'size' | 'milk' | 'sugar' | 'extras';

type Choice = {
  id: string;
  name: string;
  price: number;
  group: string;
};

const money = (n: number) => `$${Number(n || 0).toFixed(2)}`;

const hotIds = [
  'bb-original-1',
  'bb-original-2',
  'bb-original-3',
  'bb-original-13',
  'bb-original-25',
  'bb-original-26',
  'bb-original-27',
  'bb-original-31'
];

const coldIds = [
  'bb-original-7',
  'bb-original-8',
  'bb-original-9',
  'bb-original-14',
  'bb-original-15',
  'bb-original-16',
  'bb-original-17',
  'bb-original-18',
  'bb-original-28',
  'bb-original-29',
  'bb-original-30',
  'bb-original-32'
];

const savoryIds = [
  'bb-original-6',
  'bb-original-11',
  'bb-original-12',
  'bb-original-22',
  'bb-original-23'
];

const sweetIds = [
  'bb-original-4',
  'bb-original-5',
  'bb-original-10',
  'bb-original-19',
  'bb-original-20',
  'bb-original-21',
  'bb-original-24'
];

// Only these six products are displayed as Best Sellers.
const bestSellerIds = [
  'bb-original-1',
  'bb-original-4',
  'bb-original-6',
  'bb-original-7',
  'bb-original-13',
  'bb-original-19'
];

const categories = [
  { id: 'all', label: 'All' },
  { id: 'hot', label: 'Hot' },
  { id: 'cold', label: 'Cold' },
  { id: 'savory', label: 'Savory' },
  { id: 'sweet', label: 'Sweet' },
  { id: 'favorites', label: '♥ Favorites' }
] as const;

const categoryFor = (item: MenuItem): string => {
  if (hotIds.includes(item.id)) return 'Hot';
  if (coldIds.includes(item.id)) return 'Cold';
  if (savoryIds.includes(item.id)) return 'Savory';
  if (sweetIds.includes(item.id)) return 'Sweet';
  return 'Other';
};

const descriptionFor = (item: MenuItem) =>
  item.description || 'Thoughtfully prepared with fresh ingredients.';

export const Menu: React.FC = () => {
  const {
    menuItems,
    addToCart,
    totalItemsCount,
    subtotal,
    isMenuLoading,
    menuError,
    refreshMenu
  } = useCart();

  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState('');

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('brew-bite-favorites') || '[]'
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      'brew-bite-favorites',
      JSON.stringify(favorites)
    );
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites(old =>
      old.includes(id)
        ? old.filter(fav => fav !== id)
        : [...old, id]
    );
  };

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!selected) return;

    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };

    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();

    const result = menuItems.filter(item => {
      const matchesCategory =
        category === 'all' ||
        (category === 'hot' && hotIds.includes(item.id)) ||
        (category === 'cold' && coldIds.includes(item.id)) ||
        (category === 'savory' && savoryIds.includes(item.id)) ||
        (category === 'sweet' && sweetIds.includes(item.id)) ||
        (category === 'favorites' && favorites.includes(item.id));

      return (
        item.available !== false &&
        matchesCategory &&
        (!q ||
          `${item.name} ${item.description} ${categoryFor(item)}`
            .toLowerCase()
            .includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      result.sort(
        (a, b) => getEffectivePrice(a) - getEffectivePrice(b)
      );
    }

    if (sortBy === 'price-desc') {
      result.sort(
        (a, b) => getEffectivePrice(b) - getEffectivePrice(a)
      );
    }

    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortBy === 'featured') {
      result.sort(
        (a, b) =>
          Number(bestSellerIds.includes(b.id)) -
          Number(bestSellerIds.includes(a.id))
      );
    }

    return result;
  }, [menuItems, category, query, sortBy, favorites]);

  const handleAdd = (
    item: MenuItem,
    choices: Choice[],
    quantity: number,
    note: string
  ) => {
    const byGroup = (g: string) =>
      choices.filter(c => c.group === g);

    const sizeChoice = byGroup('size')[0];
    const milkChoice = byGroup('milk')[0];
    const sugarChoice = byGroup('sugar')[0];

    const size: SizeOption | undefined = sizeChoice
      ? (item.sizeOptions || []).find(o => o.id === sizeChoice.id)
      : undefined;

    const milk: MilkOption | undefined = milkChoice
      ? (item.milkOptions || []).find(o => o.id === milkChoice.id)
      : undefined;

    const sugar: SugarOption | undefined = sugarChoice
      ? (item.sugarOptions || []).find(o => o.id === sugarChoice.id)
      : undefined;

    const extras: ExtraOption[] = byGroup('extras').map(c => ({
      id: c.id,
      name: c.name,
      price: c.price
    }));

    const options: CartItemOptions = {
      size,
      milk,
      sugar,
      extras,
      specialInstructions: note
    };

    addToCart(item, options, quantity);
    setSelected(null);
    setToast(`${item.name} added to your cart`);
  };

  const currentCategory =
    categories.find(c => c.id === category)?.label || 'All';

  return (
    <div className="menu-only-app">
      <main className="mo-main" id="menu">

        <div className="mo-intro">
          <div>
            <span className="mo-eyebrow">
              FRESHLY BREWED · BAKED DAILY
            </span>
            <h1>Our Menu</h1>
            <p>
              Explore carefully brewed coffee, refreshing drinks
              and freshly baked favourites.
            </p>
          </div>

          <div className="mo-menu-count">
            <Coffee size={22} />
            <span>{menuItems.length} menu items</span>
          </div>
        </div>

        <section className="mo-controls" aria-label="Menu controls">

          <label className="mo-search">
            <Search size={18} />

            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search drinks, food, desserts..."
            />

            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              {query && <X size={16} />}
            </button>
          </label>

          <label className="mo-sort">
            <SlidersHorizontal size={16} />
            <span>Sort by</span>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>

        </section>

        <nav className="mo-categories" aria-label="Menu categories">
          {categories.map(c => (
            <button
              type="button"
              key={c.id}
              className={category === c.id ? 'active' : ''}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
              {c.id === 'favorites' && favorites.length > 0 && (
                <span> ({favorites.length})</span>
              )}
            </button>
          ))}
        </nav>

        <div className="mo-results-heading" id="menu-items">
          <h2>
            {category === 'all'
              ? 'Discover our favourites'
              : currentCategory}
          </h2>

          <span>{shown.length} items</span>
        </div>

        {isMenuLoading && menuItems.length === 0 ? (
          <div className="mo-state">
            <Coffee size={28} />
            <p>Preparing the menu...</p>
          </div>
        ) : menuError && menuItems.length === 0 ? (
          <div className="mo-state mo-error">
            <p>{menuError}</p>
            <button onClick={() => void refreshMenu()}>
              Try again
            </button>
          </div>
        ) : shown.length === 0 ? (
          <div className="mo-state">
            <p>
              {category === 'favorites'
                ? 'You have no favorites yet. Tap the heart on any item to save it here.'
                : 'No menu items match your search.'}
            </p>
          </div>
        ) : (
          <div className="mo-grid">
            {shown.map((item, index) => {
              const isFavorite = favorites.includes(item.id);

              return (
                <article className="mo-card" key={item.id}>

                  <div className="mo-card-image" style={{ position: 'relative' }}>
                    <img
                      src={item.image}
                      alt={item.name}
                      loading={index < 4 ? 'eager' : 'lazy'}
                    />

                    {bestSellerIds.includes(item.id) && (
                      <span className="mo-badge">Bestseller</span>
                    )}

                    <button
                      type="button"
                      className={`mo-favorite-button mo-favorite-on-image ${
                        isFavorite ? 'is-favorite' : ''
                      }`}
                      onClick={() => toggleFavorite(item.id)}
                      aria-label={
                        isFavorite
                          ? `Remove ${item.name} from favorites`
                          : `Add ${item.name} to favorites`
                      }
                      aria-pressed={isFavorite}
                      style={{
                        position: 'absolute',
                        top: '13px',
                        right: '18px',
                        zIndex: 2,
                        width: '40px',
                        height: '40px',
                        minWidth: '40px',
                        padding: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(255,255,255,0.78)',
                        borderRadius: '50%',
                        background: isFavorite
                          ? '#6b4030'
                          : 'rgba(255, 250, 245, 0.94)',
                        color: isFavorite ? '#fffaf5' : '#6b4030',
                        boxShadow: '0 4px 14px rgba(35, 22, 15, 0.18)',
                        backdropFilter: 'blur(6px)',
                        cursor: 'pointer',
                        transition: 'all 180ms ease'
                      }}
                    >
                      <Heart
                        size={18}
                        strokeWidth={2}
                        fill={isFavorite ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="mo-card-body">
                    <span className="mo-card-category">
                      {categoryFor(item)}
                    </span>

                    <h3>{item.name}</h3>
                    <p>{descriptionFor(item)}</p>

                    <div
                      className="mo-card-bottom"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '14px',
                        flexWrap: 'nowrap',
                        marginTop: 'auto'
                      }}
                    >
                      <b
                        style={{
                          color: '#936b50',
                          fontSize: '25px',
                          lineHeight: 1,
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          flexShrink: 0
                        }}
                      >
                        {money(getEffectivePrice(item))}
                      </b>

                      <div
                        className="mo-card-actions"
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          gap: '10px',
                          flexShrink: 0
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          aria-label={`Customize ${item.name}`}
                          style={{
                            minHeight: '46px',
                            padding: '0 21px',
                            border: '1px solid #493126',
                            borderRadius: '999px',
                            background: '#493126',
                            color: '#fffaf5',
                            fontSize: '15px',
                            fontWeight: 600,
                            lineHeight: 1,
                            whiteSpace: 'nowrap',
                            cursor: 'pointer',
                            boxShadow: '0 3px 8px rgba(73, 49, 38, 0.12)',
                            transition: 'background 180ms ease, transform 180ms ease',
                            flexShrink: 0
                          }}
                        >
                          Customize
                        </button>
                      </div>
                    </div>
                  </div>

                </article>
              );
            })}
          </div>
        )}

      </main>

      {totalItemsCount > 0 && (
        <button
          type="button"
          className="mo-floating-cart"
          onClick={() => {
            window.location.href = '/cart';
          }}
        >
          <ShoppingBag size={18} />
          <span>View your order · {totalItemsCount}</span>
          <b>{money(subtotal)}</b>
        </button>
      )}

      {toast && (
        <div className="mo-toast" role="status">
          {toast}
        </div>
      )}

      {selected && (
        <Customize
          item={selected}
          onClose={() => setSelected(null)}
          onAdd={handleAdd}
        />
      )}

    </div>
  );
};

const Customize: React.FC<{
  item: MenuItem;
  onClose: () => void;
  onAdd: (
    item: MenuItem,
    choices: Choice[],
    quantity: number,
    note: string
  ) => void;
}> = ({ item, onClose, onAdd }) => {

  const groups: {
    key: GroupName;
    label: string;
    options: Choice[];
  }[] = [
    {
      key: 'size',
      label: 'Size',
      options: (item.sizeOptions || []).map(o => ({
        id: o.id,
        name: o.name,
        price: o.priceModifier,
        group: 'size'
      }))
    },
    {
      key: 'milk',
      label: 'Milk',
      options: (item.milkOptions || []).map(o => ({
        id: o.id,
        name: o.name,
        price: o.priceModifier,
        group: 'milk'
      }))
    },
    {
      key: 'sugar',
      label: 'Sugar level',
      options: (item.sugarOptions || []).map(o => ({
        id: o.id,
        name: o.name,
        price: 0,
        group: 'sugar'
      }))
    },
    {
      key: 'extras',
      label: 'Extras & preparation',
      options: (item.extraOptions || []).map(o => ({
        id: o.id,
        name: o.name,
        price: o.price,
        group: 'extras'
      }))
    }
  ].filter(
    (g): g is {
      key: GroupName;
      label: string;
      options: Choice[];
    } => g.options.length > 0
  );

  const [choices, setChoices] = useState<Record<string, Choice[]>>(
    () =>
      Object.fromEntries(
        groups
          .filter(g => g.key !== 'extras')
          .map(g => [g.key, g.options.slice(0, 1)])
      )
  );

  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  const selectedChoices = Object.values(choices).flat();

  const total =
    (getEffectivePrice(item) +
      selectedChoices.reduce((s, c) => s + c.price, 0)) *
    quantity;

  const toggle = (g: string, c: Choice, multi: boolean) =>
    setChoices(old => {
      const cur = old[g] || [];

      return {
        ...old,
        [g]: multi
          ? cur.some(x => x.id === c.id)
            ? cur.filter(x => x.id !== c.id)
            : [...cur, c]
          : [c]
      };
    });

  return (
    <div
      className="mo-overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="mo-customizer"
        role="dialog"
        aria-modal="true"
        aria-label={`Customize ${item.name}`}
      >

        <div className="mo-customizer-image">
          <img src={item.image} alt={item.name} />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization"
          >
            <X />
          </button>
        </div>

        <div className="mo-customizer-body">
          <span className="mo-eyebrow">MADE FOR YOU</span>
          <h2>{item.name}</h2>
          <p className="mo-description">
            {descriptionFor(item)}
          </p>

          <div className="mo-base-price">
            <span>Starting from</span>
            <b>{money(getEffectivePrice(item))}</b>
          </div>

          {groups.map(g => (
            <section className="mo-option-group" key={g.key}>
              <div className="mo-option-heading">
                <h3>{g.label}</h3>
                <small>
                  {g.key === 'extras' ? 'Choose any' : 'Choose one'}
                </small>
              </div>

              <div className="mo-option-list">
                {g.options.map(o => {
                  const checked = (choices[g.key] || []).some(
                    x => x.id === o.id
                  );

                  return (
                    <label
                      className={`mo-option ${
                        checked ? 'selected' : ''
                      }`}
                      key={o.id}
                    >
                      <span>
                        <b>{o.name}</b>
                      </span>

                      <span className="mo-option-price">
                        {o.price > 0
                          ? `+${money(o.price)}`
                          : 'Included'}

                        <input
                          type={
                            g.key === 'extras' ? 'checkbox' : 'radio'
                          }
                          name={`${item.id}-${g.key}`}
                          checked={checked}
                          onChange={() =>
                            toggle(
                              g.key,
                              o,
                              g.key === 'extras'
                            )
                          }
                        />
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          ))}

          <label className="mo-special-note">
            Special instructions

            <textarea
              maxLength={250}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Tell us how you would like it prepared..."
            />

            <small>{note.length}/250</small>
          </label>

          <div className="mo-customizer-bottom">
            <div className="mo-qty">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity(q => Math.max(1, q - 1))
                }
              >
                <Minus size={14} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                disabled={quantity >= 20}
                onClick={() =>
                  setQuantity(q => Math.min(20, q + 1))
                }
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="mo-total">
              <small>Total</small>
              <b>{money(total)}</b>
            </div>
          </div>

          <button
            type="button"
            className="mo-add-button"
            onClick={() =>
              onAdd(item, selectedChoices, quantity, note.trim())
            }
          >
            <ShoppingCart size={17} />
            Add to Cart · {money(total)}
          </button>

        </div>
      </section>
    </div>
  );
};
