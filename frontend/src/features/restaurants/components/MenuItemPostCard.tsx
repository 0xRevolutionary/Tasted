import { useAuth } from '@/app/providers/AuthProvider';
import { Button } from '@/components/ui';
import { useCreateOrder } from '@/features/restaurants/hooks/useCreateOrder';
import { useDeleteMenuItem } from '@/features/restaurants/hooks/useDeleteMenuItem';
import { formatMenuPrice } from '@/features/restaurants/utils/format';
import { toPublicMediaUrl, type BackendMenuItem, type BackendRestaurant } from '@/services/api';
import { ImageOff, Pizza, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export type MenuItemPostCardProps = {
  readonly item: BackendMenuItem;
  readonly restaurant: BackendRestaurant;
  readonly businessName: string;
  readonly businessAvatarUrl?: string;
  readonly onClose: () => void;
};

/**
 * Post-style card for a menu item, shown when the item is selected from the
 * Menu tab. Food lovers can submit an order request from here.
 */
export const MenuItemPostCard = ({
  item,
  restaurant,
  businessName,
  businessAvatarUrl,
  onClose,
}: MenuItemPostCardProps) => {
  const { user } = useAuth();
  const createOrder = useCreateOrder();
  const deleteMenuItem = useDeleteMenuItem();
  const [imageFailed, setImageFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const hasPhoto =
    item.photo_url !== null &&
    item.photo_url !== undefined &&
    item.photo_url.trim().length > 0 &&
    !imageFailed;
  const price = formatMenuPrice(item.price);
  const isAvailable = item.available !== false;
  const isOwnBusiness = user?.id !== undefined && user.id === restaurant.business_user_id;
  const canOrder = user?.role === 'food_lover' && !isOwnBusiness && isAvailable;

  const handleOrder = async () => {
    if (!canOrder || createOrder.isPending || ordered) {
      return;
    }

    try {
      await createOrder.mutateAsync({ restaurantId: restaurant.id, itemId: item.id });
      setOrdered(true);
    } catch {
      // createOrder.error renders the failure message below.
    }
  };

  /**
   * Sends DELETE /api/restaurant/delete/Item/. Only the business owner sees
   * this; the backend re-checks ownership before deleting.
   */
  const handleDelete = async () => {
    if (!isOwnBusiness || deleteMenuItem.isPending) {
      return;
    }

    try {
      await deleteMenuItem.mutateAsync({ itemId: item.id });
      onClose();
    } catch {
      // deleteMenuItem.error renders the failure message below.
    }
  };

  const displayName = businessName.trim().length > 0 ? businessName : restaurant.name;

  const avatarContent =
    businessAvatarUrl !== undefined && businessAvatarUrl.length > 0 && !avatarFailed ? (
      <img
        src={businessAvatarUrl}
        alt={displayName}
        className="size-10 shrink-0 rounded-full object-cover"
        onError={() => {
          setAvatarFailed(true);
        }}
      />
    ) : (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#8bbbc9] text-m font-bold text-white"
      >
        {displayName.charAt(0).toUpperCase()}
      </span>
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg-inverse/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-item-dialog-title"
        className="relative max-h-[90vh] w-full max-w-[470px] overflow-y-auto rounded-l border border-[#dbdbdb] bg-white text-[#1a1a1a] shadow-l2"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu item"
          autoFocus
          className="absolute top-3 right-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-bg-inverse/60 text-white transition-colors hover:bg-bg-inverse/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <X size={16} aria-hidden="true" />
        </button>

        {/* 1. Header */}
        <header className="flex items-center gap-3 px-4 py-3 pr-14">
          {avatarContent}

          <div className="flex min-w-0 flex-col">
            <span className="truncate text-l leading-tight font-bold">{displayName}</span>
            <span className="truncate text-xs leading-tight text-[#4d4d4d]">{restaurant.name}</span>
          </div>
        </header>

        {/* 2. Dish photo */}
        <div className="aspect-square w-full overflow-hidden bg-[#f2f2f2]">
          {hasPhoto ? (
            <img
              src={toPublicMediaUrl(item.photo_url ?? '')}
              alt={item.name}
              className="size-full object-cover"
              onError={() => {
                setImageFailed(true);
              }}
            />
          ) : (
            <span className="flex size-full items-center justify-center text-[#8e8e8e]">
              {imageFailed ? (
                <ImageOff size={40} aria-hidden="true" />
              ) : (
                <UtensilsCrossed size={40} aria-hidden="true" />
              )}
            </span>
          )}
        </div>

        {/* 3. Item details */}
        <div className="flex items-start justify-between gap-3 px-4 pt-3">
          <div className="min-w-0">
            <h2 id="menu-item-dialog-title" className="text-l leading-tight font-bold">
              {item.name}
            </h2>

            {item.description !== null &&
            item.description !== undefined &&
            item.description.trim().length > 0 ? (
              <p className="mt-1 text-m leading-snug text-[#4d4d4d]">{item.description}</p>
            ) : null}

            {item.category !== null &&
            item.category !== undefined &&
            item.category.trim().length > 0 ? (
              <span className="mt-2 inline-block rounded-pill bg-[#8bbbc9]/15 px-2 py-0.5 text-xs font-medium text-[#4d7f8d]">
                {item.category}
              </span>
            ) : null}
          </div>

          {price !== null ? <span className="shrink-0 text-l font-semibold">{price}</span> : null}
        </div>

        {/* 4. Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span
            className={`text-xs font-medium ${
              isAvailable ? 'text-content-positive' : 'text-content-negative'
            }`}
          >
            {isAvailable ? 'Available for order' : 'Currently unavailable'}
          </span>

          {canOrder ? (
            <button
              type="button"
              onClick={() => {
                void handleOrder();
              }}
              disabled={createOrder.isPending || ordered}
              aria-busy={createOrder.isPending || undefined}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-m bg-[#8bbbc9] px-3.5 py-2 text-m font-semibold text-white transition-opacity hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Pizza size={16} aria-hidden="true" />
              <span>
                {ordered ? 'Request sent' : createOrder.isPending ? 'Sending...' : 'Order It'}
              </span>
            </button>
          ) : null}

          {isOwnBusiness ? (
            <Button
              variant="danger"
              size="sm"
              loading={deleteMenuItem.isPending}
              onClick={() => {
                void handleDelete();
              }}
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete item
            </Button>
          ) : null}
        </div>

        {ordered ? (
          <p role="status" className="px-4 pb-4 text-m text-content-positive">
            Your order request has been sent to {restaurant.name}.
          </p>
        ) : null}

        {createOrder.isError && createOrder.error !== null ? (
          <p role="alert" className="px-4 pb-4 text-m text-content-negative">
            {createOrder.error.message}
          </p>
        ) : null}

        {deleteMenuItem.isError && deleteMenuItem.error !== null ? (
          <p role="alert" className="px-4 pb-4 text-m text-content-negative">
            {deleteMenuItem.error.message}
          </p>
        ) : null}

        {!canOrder && isAvailable && user?.role !== 'food_lover' ? (
          <p className="px-4 pb-4 text-xs text-[#8e8e8e]">
            Only food lovers can submit order requests.
          </p>
        ) : null}

        <div className="px-4 pb-4">
          <Button variant="secondary" size="sm" fullWidth onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
