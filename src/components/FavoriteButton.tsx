import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { favoriteListingsQueryOptions, toggleFavorite } from "@/fn/listings";
import { cn } from "@/lib/utils";

type FavoriteButtonProps = {
  listingId: number;
  className?: string;
};

// TODO: Implement toggle favorite status mutation endpoint instead of just create favorite

const FavoriteButton = ({ listingId, className }: FavoriteButtonProps) => {
  const queryClient = useQueryClient();
  const { isLoggedIn } = useAuth();
  const { data: favorites } = useSuspenseQuery(favoriteListingsQueryOptions());
  const isFavorited = favorites
    .map((favorite) => favorite.listing_id)
    .includes(listingId);

  const { mutate: toggleFavoriteMutation } = useMutation({
    mutationFn: useServerFn(toggleFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  return (
    <button
      type="button"
      className={cn(
        "absolute top-3 right-3 rounded-full border border-neutral-200 bg-white/90 p-2 text-neutral-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer hover:opacity-80 transition-opacity",
        className,
      )}
      onClick={(e) => {
        e.preventDefault();
        toggleFavoriteMutation({ data: { listingId, isFavorited } });
      }}
      aria-pressed={isFavorited}
      aria-label="Favorite listing"
      disabled={!isLoggedIn}
    >
      <Star fill={isFavorited ? "oklch(0.371 0 0)" : "none"} />
    </button>
  );
};

export default FavoriteButton;
