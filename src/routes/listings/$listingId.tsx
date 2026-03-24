import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import FavoriteButton from "@/components/FavoriteButton";
import { listingByIdQueryOptions } from "@/fn/listings";

export const Route = createFileRoute("/listings/$listingId")({
  component: RouteComponent,
  loader: async ({ context, params }) =>
    await context.queryClient.ensureQueryData(
      listingByIdQueryOptions(Number(params.listingId)),
    ),
});

function RouteComponent() {
  const { listingId } = Route.useParams();
  const { data: listing } = useSuspenseQuery(
    listingByIdQueryOptions(Number(listingId)),
  );

  return (
    <section>
      <Link
        to="/"
        className="text-xs uppercase tracking-[0.3em] text-neutral-500"
      >
        Back to listings
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="relative overflow-hidden rounded-3xl border border-neutral-200/70 bg-white/70 shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
          <img
            src={listing.images?.[0]?.url || "https://picsum.photos/1200/900"}
            alt={listing.address}
            className="aspect-[4/3] w-full object-cover"
          />
          <FavoriteButton listingId={listing.id} />
        </div>

        <div className="rounded-3xl border border-neutral-200/70 bg-white/70 p-8 shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Listing details
          </p>
          <h1 className="mt-3 text-3xl font-serif tracking-tight">
            {listing.address}
          </h1>
          <p className="mt-4 text-3xl font-semibold">
            ${listing.price.toLocaleString()}
          </p>
          <div className="mt-4 flex items-center gap-4 text-sm text-neutral-500">
            <span>{listing.beds} beds</span>
            <span>{listing.baths} baths</span>
            <span>{listing.sq_ft} sqft</span>
          </div>

          <p className="mt-6 text-sm text-neutral-600">
            {listing.description ||
              "A refined home designed for modern living with bright interiors and thoughtful details."}
          </p>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/80 p-4 text-sm text-blue-700">
            Want a private showing? Schedule a tour with our partner agents in
            minutes.
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/30"
            >
              Schedule a tour
            </button>
            <button
              type="button"
              className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700"
            >
              Ask the agent
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
