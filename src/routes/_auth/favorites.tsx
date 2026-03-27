import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  createFavorite,
  deleteFavorite,
  favoriteListingsQueryOptions,
} from "@/fn/listings";

export const Route = createFileRoute("/_auth/favorites")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(favoriteListingsQueryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  const queryClient = useQueryClient();
  const [undoToast, setUndoToast] = useState<{
    listingId: number;
    address: string | undefined;
  } | null>(null);
  const { data: favorites } = useSuspenseQuery(favoriteListingsQueryOptions());
  const { mutate: deleteMutation, status: deleteStatus } = useMutation({
    mutationFn: useServerFn(deleteFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });
  const { mutate: undoMutation } = useMutation({
    mutationFn: useServerFn(createFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  useEffect(() => {
    if (!undoToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setUndoToast(null);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [undoToast]);

  if (!favorites.length) {
    return (
      <section>
        <h1 className="text-3xl font-serif tracking-tight">No favorites yet</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Start saving listings to see them here.
        </p>
      </section>
    );
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Saved homes
          </p>
          <h1 className="text-3xl font-serif tracking-tight">Your favorites</h1>
        </div>
        <span className="text-sm text-neutral-500">
          {favorites.length} saved listings
        </span>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map((favorite) => (
          <div
            key={favorite.id}
            className="group relative overflow-hidden rounded-2xl border border-neutral-200/70 bg-white/70 text-left shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]"
          >
            <Link
              to="/listings/$listingId"
              params={{ listingId: favorite.listing_id.toString() }}
            >
              <div className="overflow-hidden">
                <img
                  src={
                    favorite.listing?.images?.[0]?.url ||
                    "https://picsum.photos/800/600"
                  }
                  className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-105"
                  alt={favorite.listing?.address}
                />
              </div>
              <div className="p-4">
                <p className="text-xl font-semibold">
                  ${favorite.listing?.price.toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-neutral-600">
                  {favorite.listing?.address}
                </p>
                <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500">
                  <span>{favorite.listing?.beds} bd</span>
                  <span>{favorite.listing?.baths} ba</span>
                  <span>{favorite.listing?.sq_ft} sqft</span>
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() =>
                deleteMutation(
                  { data: { listingId: favorite.listing_id } },
                  {
                    onSuccess: () => {
                      setUndoToast({
                        listingId: favorite.listing_id,
                        address: favorite.listing?.address,
                      });
                    },
                  },
                )
              }
              className="absolute top-3 right-3 rounded-full border border-red-300 bg-red-50 p-2 text-red-700 shadow-sm cursor-pointer hover:bg-red-100 transition-colors"
              disabled={deleteStatus === "pending"}
              aria-label="Remove favorite"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      {undoToast && (
        <div className="fixed bottom-6 left-6 z-30 rounded-2xl border border-neutral-200 bg-white/95 px-4 py-3 text-sm shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <span className="text-neutral-600">
              Removed {undoToast.address}
            </span>
            <button
              type="button"
              onClick={() => {
                undoMutation({ data: { listingId: undoToast.listingId } });
                setUndoToast(null);
              }}
              className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 cursor-pointer"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
