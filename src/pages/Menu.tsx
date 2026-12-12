
import React, { useMemo, useState, useEffect } from 'react';
import { Coffee, Search, ShoppingBag, X, Plus, Minus, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { MenuItem, ExtraOption, SizeOption, MilkOption, SugarOption } from '../types/menu';
import { CartItemOptions } from '../types/cart';
import { getEffectivePrice } from '../lib/menuApi';
import '../components/menu/MenuDiscovery.css';

type GroupName = 'size' | 'milk' | 'sugar' | 'extras';
type Choice = { id: string; name: string; price: number; group: string };

const money = (n: number) => `$${Number(n || 0).toFixed(2)}`;

const categories = [
  { id: 'all', label: 'All' },
  { id: 'espresso', label: 'Signature Brews' },
  { id: 'cold_brew', label: 'Cold Craft' },
  { id: 'bakery', label: 'Artisan Bakery' },
  { id: 'dessert', label: 'Brunch & Plates' },
] as const;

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
      return (
        item.available !== false &&
        (category === 'all' || item.category === category) &&
        (!q || `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      result.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }

    if (sortBy === 'price-desc') {
      result.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }

    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortBy === 'featured') {
      result.sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
    }

    return result;
  }, [menuItems, category, query, sortBy]);

  const handleAdd = (
    item: MenuItem,
    choices: Choice[],
    quantity: number,
    note: string
  ) => {
    const byGroup = (g: string) => choices.filter(c => c.group === g);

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

  return (
    <div className="menu-only-app">
      <main className="mo-main" id="menu">

        <div className="mo-intro">
          <div>
            <span className="mo-eyebrow">FRESHLY BREWED · BAKED DAILY</span>
            <h1>Our Menu</h1>
            <p>
              Explore carefully brewed coffee, refreshing drinks and freshly baked favourites.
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
              placeholder="Search coffee, tea, bakery..."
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
            </button>
          ))}
        </nav>

        <div className="mo-results-heading" id="menu-items">
          <h2>
            {category === 'all'
              ? 'Discover our favourites'
              : categories.find(c => c.id === category)?.label}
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
            <button onClick={() => void refreshMenu()}>Try again</button>
          </div>
        ) : shown.length === 0 ? (
          <div className="mo-state">
            <p>No menu items match your search.</p>
          </div>
        ) : (
          <div className="mo-grid">
            {shown.map((item, index) => (
              <article className="mo-card" key={item.id}>

                <button
                  type="button"
                  className="mo-card-image"
                  onClick={() => setSelected(item)}
                  aria-label={`Customize ${item.name}`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading={index < 4 ? 'eager' : 'lazy'}
                  />

                  {item.popular && (
                    <span className="mo-badge">Bestseller</span>
                  )}
                </button>

                <div className="mo-card-body">
                  <span className="mo-card-category">
                    {categories.find(c => c.id === item.category)?.label}
                  </span>

                  <h3>{item.name}</h3>
                  <p>{descriptionFor(item)}</p>

                  <div className="mo-card-bottom">
                    <b>{money(getEffectivePrice(item))}</b>

                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                    >
                      Customize <Plus size={15} />
                    </button>
                  </div>
                </div>

              </article>
            ))}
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
          <p className="mo-description">{descriptionFor(item)}</p>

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
                      className={`mo-option ${checked ? 'selected' : ''}`}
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
                          type={g.key === 'extras' ? 'checkbox' : 'radio'}
                          name={`${item.id}-${g.key}`}
                          checked={checked}
                          onChange={() =>
                            toggle(g.key, o, g.key === 'extras')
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
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
              >
                <Minus size={14} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                disabled={quantity >= 20}
                onClick={() => setQuantity(q => Math.min(20, q + 1))}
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
            Add to Cart · {money(total)}
          </button>

        </div>
      </section>
    </div>
  );
};
