import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { createFavorite } from "@/fn/listings";
import { cn } from "@/lib/utils";

type FavoriteButtonProps = {
  listingId: number;
  className?: string;
};

const FavoriteButton = ({ listingId, className }: FavoriteButtonProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const { isLoggedIn } = useAuth();
  const { mutate: favoriteMutation, status } = useMutation({
    mutationFn: useServerFn(createFavorite),
    onSuccess: () => setIsFavorite(true),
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
        if (!isLoggedIn || status === "pending" || isFavorite) {
          return;
        }
        favoriteMutation({ data: { listingId } });
      }}
      aria-pressed={isFavorite}
      aria-label="Favorite listing"
      disabled={!isLoggedIn}
    >
      <Star className={isFavorite ? "fill-amber-400 text-amber-500" : ""} />
    </button>
  );
};

export default FavoriteButton;
