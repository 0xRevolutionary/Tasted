import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, X, XCircle } from 'lucide-react';

import { useCreateMenuItem } from '@/features/restaurants/hooks/useCreateMenuItem';
import { MAX_POST_IMAGE_SIZE_BYTES, validateImageSize } from '@/lib/image-upload';
import type { BackendRestaurant } from '@/services/api';

const PRICE_PATTERN = /^\d{1,6}(\.\d{1,4})?$/;

const CATEGORY_SUGGESTIONS = [
  'starters',
  'mains',
  'sides',
  'desserts',
  'drinks',
  'ramen',
  'pastry',
  'cake',
  'cookies',
] as const;

export type MenuItemFormProps = {
  readonly restaurant: BackendRestaurant;
  readonly onCreated: () => void;
};

/**
 * Form for a business user to add an item to their restaurant's menu.
 * The backend derives the restaurant from the authenticated user.
 */
export const MenuItemForm = ({ restaurant, onCreated }: MenuItemFormProps) => {
  const categoryListId = useId();
  const createMenuItem = useCreateMenuItem();

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const trimmedPrice = price.trim();
  const isPriceValid = trimmedPrice.length === 0 || PRICE_PATTERN.test(trimmedPrice);
  const canSubmit = name.trim().length > 0 && isPriceValid && !createMenuItem.isPending;

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const validationError = validateImageSize(file, MAX_POST_IMAGE_SIZE_BYTES);
    if (validationError !== null) {
      setPhotoError(validationError);
      setPhotoFile(null);
      setPhotoPreview('');
      event.target.value = '';
      return;
    }

    setPhotoError(null);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setPhotoError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    setError(null);

    try {
      await createMenuItem.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        price: trimmedPrice || null,
        category: category.trim() || null,
        available,
        photoFile,
      });

      onCreated();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not create the menu item. Please try again.',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-[#8e8e8e]">
        Adding an item to <span className="font-semibold">{restaurant.name}</span>.
      </p>

      {!photoPreview ? (
        <label className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#dbdbdb] bg-[#fafafa] text-[#8e8e8e] transition-colors hover:border-[#8bbbc9] hover:text-[#1a1a1a]">
          <ImagePlus className="h-10 w-10 text-[#8bbbc9]" />
          <span className="text-sm font-medium">Click to upload a menu photo</span>
          <span className="text-xs">Optional · up to 5 MB</span>
          <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
        </label>
      ) : (
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f2f2f2]">
          <img src={photoPreview} alt="Menu item preview" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={clearPhoto}
            aria-label="Remove photo"
            className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {photoError !== null ? (
        <p
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ed4956]"
        >
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{photoError}</span>
        </p>
      ) : null}

      <div className="flex flex-col gap-1">
        <label htmlFor="menu-item-name" className="text-xs font-semibold text-[#8e8e8e]">
          Item name *
        </label>
        <input
          id="menu-item-name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="e.g. Spicy Miso Ramen"
          maxLength={200}
          required
          className="w-full rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="menu-item-description" className="text-xs font-semibold text-[#8e8e8e]">
          Description
        </label>
        <textarea
          id="menu-item-description"
          rows={3}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setError(null);
          }}
          placeholder="Describe the dish, ingredients, or what makes it special..."
          maxLength={200}
          className="w-full resize-none rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
        />
        <span className="text-[11px] text-[#8e8e8e]">{description.length}/200</span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="menu-item-category" className="text-xs font-semibold text-[#8e8e8e]">
          Category
        </label>
        <input
          id="menu-item-category"
          type="text"
          list={categoryListId}
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setError(null);
          }}
          placeholder="e.g. ramen, desserts, drinks"
          maxLength={300}
          className="w-full rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
        />
        <datalist id={categoryListId}>
          {CATEGORY_SUGGESTIONS.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="menu-item-price" className="text-xs font-semibold text-[#8e8e8e]">
          Price
        </label>
        <input
          id="menu-item-price"
          type="text"
          inputMode="decimal"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value);
            setError(null);
          }}
          placeholder="e.g. 14.50"
          className="w-full rounded-lg border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
          aria-invalid={!isPriceValid}
        />
        {!isPriceValid ? (
          <span className="text-[11px] text-[#ed4956]">
            Enter a non-negative price with up to 4 decimal places.
          </span>
        ) : (
          <span className="text-[11px] text-[#8e8e8e]">Leave empty if the item has no price.</span>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-[#1a1a1a]">
        <input
          type="checkbox"
          checked={available}
          onChange={(event) => {
            setAvailable(event.target.checked);
          }}
          className="h-4 w-4 accent-[#8bbbc9]"
        />
        Available on the menu
      </label>

      {error ? <p className="text-center text-xs text-[#ed4956]">{error}</p> : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full cursor-pointer rounded-xl bg-[#8bbbc9] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#78aab8] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {createMenuItem.isPending ? 'Adding...' : 'Add menu item'}
      </button>
    </form>
  );
};
