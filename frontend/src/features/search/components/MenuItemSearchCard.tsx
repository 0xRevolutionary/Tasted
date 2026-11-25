import { paths } from '@/app/router/paths';
import { Card, Icon } from '@/components/ui';
import { formatSearchPrice } from '@/features/search/utils/format';
import type { SearchMenuItem } from '@/types';
import { Utensils } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export type MenuItemSearchCardProps = {
  readonly item: SearchMenuItem;
  /** Business user who owns the menu item's restaurant, when known. */
  readonly ownerUserId?: string | null;
};

const MenuItemCardBody = ({ item }: MenuItemSearchCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const hasPhoto = item.photo_url.trim().length > 0 && !imageFailed;

  return (
    <Card className="overflow-hidden transition-colors hover:bg-bg-hover">
      <div className="flex gap-3 p-3 tablet:p-4">
        <div className="size-20 shrink-0 overflow-hidden rounded-s bg-bg-hover tablet:size-24">
          {hasPhoto ? (
            <img
              src={item.photo_url}
              alt={item.name}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
              onError={() => {
                setImageFailed(true);
              }}
            />
          ) : (
            <span className="flex size-full items-center justify-center text-content-tertiary">
              <Icon icon={Utensils} label="No photo" />
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-baseline justify-between gap-3">
            <span className="truncate text-l font-semibold text-content-primary">{item.name}</span>
            <span className="shrink-0 text-m font-semibold text-content-primary">
              {formatSearchPrice(item.price)}
            </span>
          </div>

          {item.description.length > 0 ? (
            <p className="line-clamp-2 text-m text-content-tertiary">{item.description}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            {item.category.length > 0 ? (
              <span className="rounded-pill bg-bg-selected px-2 py-0.5 text-xs text-content-brand">
                {item.category}
              </span>
            ) : null}
            {!item.is_active ? (
              <span className="rounded-pill bg-bg-negative-subtle px-2 py-0.5 text-xs text-content-negative">
                Unavailable
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
};

/**
 * A menu item result. When the owning business user is known, the card links
 * to that user's profile.
 */
export const MenuItemSearchCard = ({ item, ownerUserId }: MenuItemSearchCardProps) => {
  if (ownerUserId === undefined || ownerUserId === null || ownerUserId.length === 0) {
    return <MenuItemCardBody item={item} />;
  }

  return (
    <Link
      to={paths.user(ownerUserId)}
      className="block rounded-m focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
    >
      <MenuItemCardBody item={item} />
    </Link>
  );
};
