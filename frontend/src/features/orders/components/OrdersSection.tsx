import { ErrorMessage } from '@/components/feedback';
import { Button, Skeleton } from '@/components/ui';
import { cn, type ClassValue } from '@/lib/cn';
import type { Order } from '@/types';
import { Check, ClipboardList, ShoppingBag } from 'lucide-react';
import { useCompleteOrder, useMyOrders, useRestaurantOrders } from '../hooks/useOrders';

export type OrdersSectionProps = {
  /** `customer` shows orders placed by the user; `business` shows incoming orders. */
  readonly mode: 'customer' | 'business';
  readonly className?: ClassValue;
};

const formatOrderDate = (value?: string): string => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
};

const formatStatus = (status?: string | null): string => {
  if (!status) {
    return 'Pending';
  }
  return status.charAt(0).toUpperCase() + status.slice(1);
};

type OrderRowProps = {
  readonly order: Order;
  readonly mode: OrdersSectionProps['mode'];
  readonly onComplete: (orderId: string) => void;
  readonly isCompleting: boolean;
};

const OrderRow = ({ order, mode, onComplete, isCompleting }: OrderRowProps) => {
  const createdAt = formatOrderDate(order.created_at);

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-m border border-[#dbdbdb] bg-white p-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-m font-semibold text-content-primary">
          {order.menu_item_name ?? 'Menu item'}
        </p>
        <p className="text-s text-content-tertiary">
          {mode === 'customer' ? `${order.resto_name ?? 'Restaurant'} · ` : null}
          {createdAt.length > 0 ? `${createdAt} · ` : null}
          Order #{order.id.slice(0, 8)} · {formatStatus(order.status)}
        </p>
      </div>

      {mode === 'business' ? (
        <Button
          variant="secondary"
          size="sm"
          loading={isCompleting}
          onClick={() => {
            onComplete(order.id);
          }}
        >
          <Check size={14} aria-hidden="true" />
          Mark as done
        </Button>
      ) : null}
    </li>
  );
};

/**
 * Order list shown on a profile.
 *
 * Customers see the orders they placed; business profiles see the orders made
 * to their restaurant and can mark them as done, which removes them.
 */
export const OrdersSection = ({ mode, className }: OrdersSectionProps) => {
  const myOrders = useMyOrders(mode === 'customer');
  const restaurantOrders = useRestaurantOrders(mode === 'business');
  const ordersQuery = mode === 'customer' ? myOrders : restaurantOrders;
  const completeOrder = useCompleteOrder();

  const orders = ordersQuery.data ?? [];
  const title = mode === 'customer' ? 'My orders' : 'Restaurant orders';
  const Icon = mode === 'customer' ? ShoppingBag : ClipboardList;

  return (
    <section
      aria-label={title}
      className={cn('mx-auto w-full max-w-[56rem] border-t border-[#dbdbdb]', className)}
    >
      <div className="flex w-full justify-center">
        <div className="-mt-px flex items-center gap-1.5 border-t border-[#262626] py-3 text-xs font-semibold tracking-widest text-[#262626] uppercase">
          <Icon size={14} aria-hidden="true" />
          <span>{title}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-2 pb-8 tablet:px-6">
        {ordersQuery.isPending ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label={`Loading ${title}`}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" rounded="s" />
            ))}
          </div>
        ) : null}

        {ordersQuery.isError ? (
          <ErrorMessage
            title={`Could not load ${title.toLowerCase()}`}
            message={ordersQuery.error.message}
            onRetry={() => {
              void ordersQuery.refetch();
            }}
          />
        ) : null}

        {completeOrder.isError ? (
          <p role="alert" className="text-m text-content-negative">
            {completeOrder.error.message}
          </p>
        ) : null}

        {!ordersQuery.isPending && !ordersQuery.isError && orders.length === 0 ? (
          <p className="px-2 py-6 text-center text-m text-content-tertiary">
            {mode === 'customer'
              ? 'Orders you place will appear here.'
              : 'Orders placed at your restaurant will appear here.'}
          </p>
        ) : null}

        {orders.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {orders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                mode={mode}
                isCompleting={completeOrder.isPending && completeOrder.variables === order.id}
                onComplete={(orderId) => {
                  completeOrder.mutate(orderId);
                }}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
};
