import React, { useState } from 'react';
import { useCart } from '../../hooks/useCart';
import { OwnerSidebar } from '../../components/owner/OwnerSidebar';
import { ProductTable } from '../../components/owner/ProductTable';
import { ProductForm } from '../../components/owner/ProductForm';
import { MenuItem } from '../../types/menu';
import { Loader } from '../../components/common/Loader';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

export const OwnerCatalog: React.FC = () => {
  const {
    menuItems,
    catalogStats,
    isMenuLoading,
    menuError,
    refreshMenu,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
    toggleDailySpecial,
  } = useCart();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MenuItem | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (product: MenuItem) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleSaveProduct = async (itemData: MenuItem | Omit<MenuItem, 'id'>) => {
    if ('id' in itemData) {
      const updated = await updateMenuItem(itemData as MenuItem);
      showToast(`Updated "${updated.name}" on the live menu.`);
    } else {
      const created = await addMenuItem(itemData as Omit<MenuItem, 'id'>);
      showToast(`Added "${created.name}" to the catalog.`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusyItemId(id);
    try {
      await deleteMenuItem(id);
      showToast('Menu item removed from catalog.');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleToggleAvailability = async (id: string) => {
    setBusyItemId(id);
    try {
      const updated = await toggleItemAvailability(id);
      showToast(
        `"${updated.name}" marked ${updated.available ? 'In Stock' : 'Sold Out'}.`
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const handleToggleDailySpecial = async (id: string) => {
    setBusyItemId(id);
    try {
      const updated = await toggleDailySpecial(id);
      showToast(
        updated.isDailySpecial
          ? `"${updated.name}" featured as a Daily Special.`
          : `"${updated.name}" removed from Daily Specials.`
      );
    } finally {
      setBusyItemId(null);
    }
  };

  return (
    <div className="bg-canvas min-h-[calc(100vh-5rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oat pb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold font-display text-primary">
              Catalog &amp; Daily Specials
            </h1>
            <p className="text-cocoa text-sm mt-1">
              Manage coffee and bakery items, set Daily Specials, update prices, and toggle in-stock status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshMenu()}
            disabled={isMenuLoading}
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-surface border border-oat text-primary hover:bg-chip text-xs font-bold shadow-card transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 text-secondary ${isMenuLoading ? 'animate-spin' : ''}`}
            />
            <span>Refresh Sync</span>
          </button>
        </div>

        {menuError && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-error/10 border border-error/30 text-error text-xs font-semibold">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                Server sync issue: {menuError}. Start the API server (`npm run server`) and retry.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void refreshMenu()}
              className="px-3 py-1.5 rounded-lg bg-error text-surface font-bold text-xs cursor-pointer self-start sm:self-auto"
            >
              Retry
            </button>
          </div>
        )}

        {toastMessage && (
          <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-tertiary/15 border border-tertiary/30 text-tertiary text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <OwnerSidebar onAddNewProduct={handleOpenAddForm} stats={catalogStats} />
          </div>

          <div className="lg:col-span-8">
            {isMenuLoading && menuItems.length === 0 ? (
              <div className="bg-surface rounded-3xl border border-oat p-12 shadow-card">
                <Loader text="Loading catalog from server..." />
              </div>
            ) : (
              <ProductTable
                products={menuItems}
                onEditProduct={handleOpenEditForm}
                onDeleteProduct={handleDeleteProduct}
                onToggleAvailability={handleToggleAvailability}
                onToggleDailySpecial={handleToggleDailySpecial}
                busyItemId={busyItemId}
              />
            )}
          </div>
        </div>

        <ProductForm
          product={editingProduct}
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveProduct}
        />
      </div>
    </div>
  );
};
