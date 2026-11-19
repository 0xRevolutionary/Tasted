import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Star, X, XCircle } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { useCreatePost } from '@/features/posts';
import { MenuItemForm } from '@/features/restaurants';
import { MAX_POST_IMAGE_SIZE_BYTES, validateImageSize } from '@/lib/image-upload';
import {
  restaurantsApi,
  toPublicMediaUrl,
  uploadsApi,
  type BackendMenuItem,
  type BackendRestaurant,
  type CreatePostRequest,
} from '@/services/api';

const formatMenuPrice = (price: string | number | null | undefined): string => {
  if (price === null || price === undefined || price === '') return '';
  const numeric = Number(price);
  return Number.isFinite(numeric) ? ` - $${numeric.toFixed(2)}` : '';
};

const MAX_POST_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_POST_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

const validatePostImage = (file: File): string | null => {
  if (!ALLOWED_POST_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_POST_IMAGE_TYPES)[number])) {
    return 'Please choose a JPEG, PNG, or WebP image.';
  }

  if (file.size > MAX_POST_IMAGE_SIZE_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }

  return null;
};

export const CreatePostPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isRestaurantUser = user?.role === 'food_business';
  const createPost = useCreatePost(user?.id);
  const [creationMode, setCreationMode] = useState<'post' | 'menu_item'>('post');

  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restaurant validation & menu state
  const [restaurants, setRestaurants] = useState<BackendRestaurant[]>([]);
  const [restaurantInput, setRestaurantInput] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState<BackendRestaurant | null>(null);
  const [isRestaurantDropdownOpen, setIsRestaurantDropdownOpen] = useState(false);
  const restaurantDropdownRef = useRef<HTMLDivElement | null>(null);
  const [myRestaurant, setMyRestaurant] = useState<BackendRestaurant | null>(null);
  const [menuItems, setMenuItems] = useState<BackendMenuItem[]>([]);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState('');
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(true);
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);

  // Default rating to 0 so normal users must explicitly select 1-5 stars
  const [rating, setRating] = useState<number>(0);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);

  const canCreateMenuItem = isRestaurantUser && myRestaurant !== null;
  const activeCreationMode =
    creationMode === 'menu_item' && canCreateMenuItem ? 'menu_item' : 'post';

  // 1. Load available restaurants (or the restaurant user's own restaurant)
  useEffect(() => {
    let active = true;
    setIsLoadingRestaurants(true);

    void (async () => {
      try {
        if (isRestaurantUser) {
          const owned = await restaurantsApi.getMyRestaurants();
          if (active && owned[0]) {
            setMyRestaurant(owned[0]);
          }
        } else {
          const allRestos = await restaurantsApi.getAllRestaurants();
          if (active) {
            setRestaurants(allRestos);
          }
        }
      } catch {
        // Ignore if no restaurants exist yet
      } finally {
        if (active) {
          setIsLoadingRestaurants(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isRestaurantUser]);

  // The restaurant must be explicitly chosen from the suggestions.
  const matchedRestaurant = isRestaurantUser ? myRestaurant : selectedRestaurant;

  // Match suggestions as soon as the user types; never auto-select one.
  const matchingSuggestions: BackendRestaurant[] = useMemo(() => {
    if (isRestaurantUser) {
      return [];
    }

    const query = restaurantInput.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return restaurants
      .filter((restaurant) => restaurant.name.toLowerCase().includes(query))
      .slice(0, 8);
  }, [isRestaurantUser, restaurantInput, restaurants]);

  const showRestaurantSuggestions =
    !isRestaurantUser &&
    isRestaurantDropdownOpen &&
    selectedRestaurant === null &&
    matchingSuggestions.length > 0;

  useEffect(() => {
    if (!isRestaurantDropdownOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        restaurantDropdownRef.current !== null &&
        !restaurantDropdownRef.current.contains(event.target as Node)
      ) {
        setIsRestaurantDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isRestaurantDropdownOpen]);

  // 2. When a valid restaurant is matched (or owned), fetch its available menu items
  useEffect(() => {
    const restoId = matchedRestaurant?.id;
    if (!restoId) {
      setMenuItems([]);
      setSelectedMenuItemId('');
      return;
    }

    let active = true;
    setIsLoadingMenu(true);
    setSelectedMenuItemId('');

    void (async () => {
      const items = await restaurantsApi.getRestaurantMenuItems(restoId);
      if (active) {
        const availableItems = Array.isArray(items)
          ? items.filter((item) => item.available !== false)
          : [];
        setMenuItems(availableItems);
        setIsLoadingMenu(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [matchedRestaurant?.id]);

  const availableMenuItems = useMemo(
    () => menuItems.filter((item) => item.available !== false),
    [menuItems],
  );

  const selectedMenuItem = useMemo(
    () => availableMenuItems.find((item) => item.id === selectedMenuItemId) ?? null,
    [availableMenuItems, selectedMenuItemId],
  );

  const handleRestaurantInputChange = (value: string) => {
    setRestaurantInput(value);
    setSelectedRestaurant(null);
    setIsRestaurantDropdownOpen(true);
    setError(null);
  };

  const handleRestaurantSelect = (restaurant: BackendRestaurant) => {
    setSelectedRestaurant(restaurant);
    setRestaurantInput(restaurant.name);
    setIsRestaurantDropdownOpen(false);
    setError(null);
  };

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validatePostImage(file);
    if (validationError !== null) {
      setError(validationError);
      e.target.value = '';
      return;
    }

    setError(null);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const isRatingValid = isRestaurantUser || (rating >= 1 && rating <= 5);

  const canSubmit = Boolean(
    photoFile &&
    photoUrl.trim() &&
    caption.trim() &&
    matchedRestaurant &&
    !isLoadingRestaurants &&
    !isLoadingMenu &&
    isRatingValid &&
    !isSubmitting,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting || isLoadingRestaurants || isLoadingMenu) {
      return;
    }

    if (!photoFile) {
      setError('Please select a photo for your post.');
      return;
    }

    if (!matchedRestaurant) {
      setError('Please select a restaurant from the suggestions.');
      return;
    }

    if (!isRestaurantUser && (rating < 1 || rating > 5)) {
      setError('Please select a star rating (1 to 5 stars).');
      return;
    }

    if (!caption.trim()) {
      setError('Please write a caption for your post.');
      return;
    }

    const file = photoFile;
    const restaurant = matchedRestaurant;

    setIsSubmitting(true);
    setError(null);

    try {
      const upload = await uploadsApi.uploadPostImage(file);
      const payload: CreatePostRequest = {
        restaurant_id: restaurant.id,
        ...(selectedMenuItem ? { menu_item_id: selectedMenuItem.id } : {}),
        caption: caption.trim(),
        photo_url: toPublicMediaUrl(upload.image_url),
        ...(isRestaurantUser ? {} : { rating }),
      };

      await createPost.mutateAsync(payload);
      navigate(paths.profile);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not create the post. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStarDisplay = hoveredStar ?? rating;
  const hasTypedRestaurant = !isRestaurantUser && restaurantInput.trim().length > 0;

  return (
    <div className="mx-auto w-full max-w-[470px] py-6 px-4">
      <div className="overflow-hidden rounded-l border border-[#dbdbdb] bg-white p-6 shadow-l1">
        <h1 className="mb-3 text-xl font-bold text-[#1a1a1a]">
          {activeCreationMode === 'menu_item' ? 'Add a menu item' : 'Create new post'}
        </h1>

<<<<<<< HEAD
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Photo Picker / Preview */}
          {!photoUrl ? (
            <label className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#dbdbdb] bg-[#fafafa] text-[#8e8e8e] transition-colors hover:border-[#8bbbc9] hover:text-[#1a1a1a]">
              <ImagePlus className="h-10 w-10 text-[#8bbbc9]" />
              <span className="text-sm font-medium">Click to upload a dish photo</span>
              <input
                type="file"
                accept={ALLOWED_POST_IMAGE_TYPES.join(',')}
                onChange={handleImageFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f2f2f2]">
              <img
                src={photoUrl}
                alt="Post preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setPhotoUrl('');
                  setPhotoFile(null);
                }}
                aria-label="Remove photo"
                className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
=======
        <div role="group" aria-label="Choose what to create" className="mb-5 flex gap-2">
          <button
            type="button"
            aria-pressed={activeCreationMode === 'post'}
            onClick={() => {
              setCreationMode('post');
              setError(null);
            }}
            className={`flex-1 cursor-pointer rounded-m px-3 py-2 text-m font-semibold transition-colors ${
              activeCreationMode === 'post'
                ? 'bg-[#8bbbc9] text-white'
                : 'bg-[#f0f2f5] text-[#1a1a1a] hover:bg-[#e4e6eb]'
            }`}
          >
            New post
          </button>
>>>>>>> main

          {canCreateMenuItem ? (
            <button
              type="button"
              aria-pressed={activeCreationMode === 'menu_item'}
              onClick={() => {
                setCreationMode('menu_item');
                setError(null);
              }}
              className={`flex-1 cursor-pointer rounded-m px-3 py-2 text-m font-semibold transition-colors ${
                activeCreationMode === 'menu_item'
                  ? 'bg-[#8bbbc9] text-white'
                  : 'bg-[#f0f2f5] text-[#1a1a1a] hover:bg-[#e4e6eb]'
              }`}
            >
              New menu item
            </button>
          ) : null}
        </div>

        {activeCreationMode === 'menu_item' && myRestaurant !== null ? (
          <MenuItemForm
            restaurant={myRestaurant}
            onCreated={() => {
              navigate(paths.profile);
            }}
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 1. Photo Picker / Preview */}
            {!photoUrl ? (
              <label className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-m border-2 border-dashed border-[#dbdbdb] bg-[#fafafa] text-[#8e8e8e] transition-colors hover:border-[#8bbbc9] hover:text-[#1a1a1a]">
                <ImagePlus className="h-10 w-10 text-[#8bbbc9]" />
                <span className="text-m font-medium">Click to upload a dish photo</span>
                <span className="text-xs">Up to 5 MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative aspect-square w-full overflow-hidden rounded-m bg-[#f2f2f2]">
                <img src={photoUrl} alt="Post preview" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoUrl('');
                    setPhotoFile(null);
                    setPhotoError(null);
                  }}
                  aria-label="Remove photo"
                  className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-bg-inverse/60 text-white hover:bg-bg-inverse/80"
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

            {/* 2. Restaurant Name Input & Validation (Normal User ONLY) */}
            {!isRestaurantUser ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="post-restaurant" className="text-xs font-semibold text-[#8e8e8e]">
                  Restaurant name *
                </label>

                <div ref={restaurantDropdownRef} className="relative">
                  <input
                    id="post-restaurant"
                    type="text"
                    value={restaurantInput}
                    onChange={(event) => {
                      handleRestaurantInputChange(event.target.value);
                    }}
                    onFocus={() => {
                      if (selectedRestaurant === null) {
                        setIsRestaurantDropdownOpen(true);
                      }
                    }}
                    placeholder={
                      isLoadingRestaurants
                        ? 'Loading available restaurants...'
                        : 'Type restaurant name...'
                    }
                    disabled={isLoadingRestaurants}
                    required
                    autoComplete="off"
                    aria-expanded={showRestaurantSuggestions}
                    aria-controls="restaurant-suggestions"
                    className="w-full rounded-s border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-m text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none disabled:opacity-50"
                  />

                  {showRestaurantSuggestions ? (
                    <ul
                      id="restaurant-suggestions"
                      className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-s border border-[#dbdbdb] bg-white py-1 shadow-l3"
                    >
                      {matchingSuggestions.map((restaurant) => (
                        <li key={restaurant.id}>
                          <button
                            type="button"
                            onClick={() => {
                              handleRestaurantSelect(restaurant);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-m text-[#1a1a1a] hover:bg-[#f0f2f5]"
                          >
                            <span className="truncate">{restaurant.name}</span>
                            {restaurant.city ? (
                              <span className="shrink-0 text-[11px] text-[#8e8e8e]">
                                {restaurant.city}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                {/* Validation Feedback */}
                {hasTypedRestaurant ? (
                  selectedRestaurant !== null ? (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Selected restaurant: {selectedRestaurant.name}</span>
                    </p>
                  ) : matchingSuggestions.length > 0 ? (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8e8e8e]">
                      <span>Select a restaurant from the suggestions.</span>
                    </p>
                  ) : (
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ed4956]">
                      <XCircle className="h-4 w-4 shrink-0" />
                      <span>No matching restaurant found.</span>
                    </p>
                  )
                ) : null}
              </div>
            ) : null}

            {/* 3. Menu Selection (Strictly required to post, filters available !== false) */}
            {matchedRestaurant ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="post-menu-item" className="text-xs font-semibold text-[#8e8e8e]">
                  Select menu item (optional)
                </label>
                <select
                  id="post-menu-item"
                  value={selectedMenuItemId}
                  onChange={(e) => {
                    setSelectedMenuItemId(e.target.value);
                    setError(null);
                  }}
                  disabled={isLoadingMenu || availableMenuItems.length === 0}
                  className="w-full rounded-s border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-m text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none disabled:opacity-50"
                >
                  {isLoadingMenu ? (
                    <option value="">Loading menu items...</option>
                  ) : availableMenuItems.length === 0 ? (
                    <option value="">No menu items available</option>
                  ) : (
                    <>
                      <option value="">-- No menu item --</option>
                      {availableMenuItems
                        .filter((item) => item.available !== false)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                            {formatMenuPrice(item.price)}
                          </option>
                        ))}
                    </>
                  )}
                </select>

                {!isLoadingMenu && availableMenuItems.length === 0 ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ed4956]">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>
                      This restaurant has no menu items yet. You can still post without one.
                    </span>
                  </p>
                ) : null}
              </div>
            ) : isRestaurantUser && !isLoadingRestaurants ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ed4956]">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>No restaurant found for your account.</span>
              </p>
            ) : null}

            {/* 4. Star Rating Selector (Normal User must select 1-5 stars) */}
            {!isRestaurantUser ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#8e8e8e]">Rating *</span>
                <div
                  role="group"
                  aria-label="Set dish rating"
                  onMouseLeave={() => setHoveredStar(null)}
                  className="inline-flex w-fit items-center gap-1 rounded-m bg-[#8bbbc9] px-3 py-2"
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled = starValue <= activeStarDisplay;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => {
                          setRating(starValue);
                          setError(null);
                        }}
                        onMouseEnter={() => setHoveredStar(starValue)}
                        aria-label={`Rate ${starValue} out of 5 stars`}
                        className="cursor-pointer p-0.5 transition-transform hover:scale-115 active:scale-95"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            isFilled ? 'fill-[#facc15] text-[#facc15]' : 'fill-white text-white'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* 5. Caption */}
            <div className="flex flex-col gap-1">
              <label htmlFor="post-caption" className="text-xs font-semibold text-[#8e8e8e]">
                Caption *
              </label>
              <textarea
                id="post-caption"
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write something about this dish..."
                maxLength={500}
                className="w-full resize-none rounded-s border border-[#dbdbdb] bg-[#fafafa] px-3 py-2 text-m text-[#1a1a1a] focus:border-[#8e8e8e] focus:outline-none"
              />
            </div>

            {error ? <p className="text-center text-xs text-[#ed4956]">{error}</p> : null}

            {/* 6. Submit Button */}
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full cursor-pointer rounded-m bg-[#8bbbc9] py-2.5 text-m font-semibold text-white transition-colors hover:bg-[#78aab8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? 'Publishing...' : 'Post'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
