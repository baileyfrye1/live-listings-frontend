import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import FavoriteButton from "@/components/FavoriteButton";
import {
  allListingsQueryOptions,
  favoriteListingsQueryOptions,
} from "@/fn/listings";
import type {
  AllFavoritesType,
  AllListingsType,
} from "@/schemas/listingSchemas";

export const Route = createFileRoute("/")({
  component: App,
  loader: async ({ context }) => {
    const queries: Promise<AllListingsType | AllFavoritesType>[] = [
      context.queryClient.ensureQueryData(allListingsQueryOptions()),
    ];

    if (context.currentUser) {
      queries.push(
        context.queryClient.ensureQueryData(favoriteListingsQueryOptions()),
      );
    }
    return await Promise.all(queries);
  },
});

function App() {
  const { data: listings } = useSuspenseQuery(allListingsQueryOptions());

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Live Listings
          </p>
          <h1 className="text-4xl font-serif tracking-tight">Discover homes</h1>
        </div>
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <span>{listings.length} homes</span>
          <span className="h-1 w-1 rounded-full bg-neutral-400" />
          <span>updated in real time</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/30"
        >
          Start a search
        </button>
        <button
          type="button"
          className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700"
        >
          Get monthly picks
        </button>
        <button
          type="button"
          className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700"
        >
          Talk to an agent
        </button>
      </div>

      {listings.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-neutral-200 bg-white/70 p-10 text-center text-sm text-neutral-500">
          No listings found yet.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <Link
              key={listing.id}
              to="/listings/$listingId"
              params={{ listingId: listing.id.toString() }}
              className="group relative overflow-hidden rounded-2xl border border-neutral-200/70 bg-white/70 text-left shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]"
            >
              <div className="overflow-hidden">
                <img
                  src={
                    listing.images?.[0]?.url || "https://picsum.photos/800/600"
                  }
                  className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-105"
                  alt={listing.address}
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xl font-semibold">
                    ${listing.price.toLocaleString()}
                  </p>
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-700">
                    New
                  </span>
                </div>
                <p className="mt-1 text-sm text-neutral-600">
                  {listing.address}
                </p>
                <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500">
                  <span>
                    {listing.beds} bed{listing.beds > 1 && "s"}
                  </span>
                  <span>
                    {listing.baths} bath{listing.baths > 1 && "s"}
                  </span>
                  <span>{listing.sq_ft} sqft</span>
                </div>
              </div>
              <FavoriteButton listingId={listing.id} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
