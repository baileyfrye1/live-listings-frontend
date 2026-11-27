import {
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
	deleteListing,
	listingByIdQueryOptions,
	updateListing,
} from "@/fn/listings";
import { currencyFormatter, formatPrice } from "@/utils/currencyFormatter";

export const Route = createFileRoute(
	"/_auth/agents/listings-management/$listingId/edit",
)({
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
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const [priceInput, setPriceInput] = useState(
		currencyFormatter.format(Number(listing.price)),
	);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [newImages, setNewImages] = useState<File[]>([]);
	const [previewUrls, setPreviewUrls] = useState<string[]>([]);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		const urls = newImages.map((file) => URL.createObjectURL(file));
		setPreviewUrls(urls);

		return () => {
			urls.forEach((url) => {
				URL.revokeObjectURL(url);
			});
		};
	}, [newImages]);

	const listingMutation = useMutation({
		mutationFn: updateListing,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["listings", listing.id] });
			queryClient.invalidateQueries({
				queryKey: ["listings", "agent", listing.agent_id],
			});
		},
	});

	const deleteMutation = useMutation({
		mutationFn: deleteListing,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["listings", "agent", listing.agent_id],
			});
			navigate({ to: "/agents/listings-management" });
		},
	});

	const heroImage =
		previewUrls[0] ||
		listing.images?.[0]?.url ||
		"https://picsum.photos/1200/900";
	const hasExistingImages = (listing.images?.length ?? 0) > 0;

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const formData = new FormData(e.currentTarget);
		const price = Number((formData.get("price") as string).replace(/\D/g, ""));

		listingMutation.mutate({
			data: {
				listingId: listing.id,
				address: (formData.get("address") as string).trim(),
				price,
				beds: Number(formData.get("beds")),
				baths: Number(formData.get("baths")),
				sq_ft: Number(formData.get("sq_ft")),
				description: (formData.get("description") as string) || "",
			},
		});
	};

	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(e.target.files ?? []);
		if (files.length === 0) return;
		setNewImages(files);
		e.target.value = "";
	};

	return (
		<section className="pb-16">
			<Link
				to="/agents/listings-management"
				className="text-sm text-neutral-500 rounded-full bg-white inline-block border p-2 font-semibold"
			>
				Back to Listings
			</Link>

			<div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p className="text-sm text-neutral-500 uppercase tracking-[0.2em]">
						Listing editor
					</p>
					<h1 className="mt-2 text-3xl font-serif tracking-tight">
						Edit Listing
					</h1>
					<p className="mt-2 text-sm text-neutral-500">{listing.address}</p>
				</div>
			</div>

			<div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
				<div className="rounded-3xl border border-neutral-200/70 bg-white/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-sm text-neutral-500 uppercase tracking-[0.2em]">
								Photos
							</p>
							<h2 className="mt-2 text-xl font-semibold">Listing Images</h2>
							<p className="mt-2 text-sm text-neutral-500">
								Upload new photos or replace the existing gallery.
							</p>
						</div>
						<div className="flex items-center gap-2">
							<button
								type="button"
								className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-600 shadow-sm transition hover:border-neutral-300 cursor-pointer"
								onClick={() => fileInputRef.current?.click()}
							>
								Upload images
							</button>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/*"
								multiple
								className="hidden"
								onChange={handleImageUpload}
							/>
						</div>
					</div>

					<div className="mt-6">
						<div className="relative overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100">
							<img
								src={heroImage}
								alt={listing.address}
								className="aspect-4/3 w-full object-cover"
							/>
							<span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-neutral-700">
								Primary
							</span>
						</div>

						<div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
							{(listing.images ?? []).map((image) => (
								<div
									key={image.id}
									className="relative overflow-hidden rounded-2xl border border-neutral-200/70 bg-neutral-100"
								>
									<img
										src={image.url}
										alt="Listing"
										className="aspect-4/3 w-full object-cover"
									/>
								</div>
							))}
							{newImages.map((file, index) => (
								<div
									key={`${file.name}-${file.lastModified}`}
									className="relative overflow-hidden rounded-2xl border border-emerald-200/70 bg-emerald-50"
								>
									<img
										src={previewUrls[index]}
										alt="New upload"
										className="aspect-4/3 w-full object-cover"
									/>
									<span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-emerald-700">
										New
									</span>
								</div>
							))}
							{!hasExistingImages && previewUrls.length === 0 ? (
								<div className="col-span-3 rounded-2xl border border-dashed border-neutral-200 p-4 text-center text-sm text-neutral-500 sm:col-span-4">
									Add photos to highlight this listing.
								</div>
							) : null}
						</div>
					</div>
				</div>

				<form
					className="rounded-3xl border border-neutral-200/70 bg-white/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.08)]"
					onSubmit={handleSubmit}
				>
					<p className="text-sm text-neutral-500 uppercase tracking-[0.2em]">
						Details
					</p>
					<h2 className="mt-2 text-xl font-semibold">Listing Information</h2>

					<div className="mt-6 grid gap-4 sm:grid-cols-2">
						<div className="flex flex-col gap-2 sm:col-span-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="address"
							>
								Address
							</label>
							<input
								id="address"
								name="address"
								type="text"
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								defaultValue={listing.address}
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="price"
							>
								Price
							</label>
							<input
								id="price"
								name="price"
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								onChange={(e) => {
									setPriceInput(formatPrice(e.target.value));
								}}
								type="text"
								value={priceInput}
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="beds"
							>
								Beds
							</label>
							<input
								type="number"
								id="beds"
								name="beds"
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								defaultValue={`${listing.beds}`}
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="baths"
							>
								Baths
							</label>
							<input
								type="number"
								id="baths"
								name="baths"
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								defaultValue={`${listing.baths}`}
							/>
						</div>
						<div className="flex flex-col gap-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="sqFt"
							>
								Sq ft
							</label>
							<input
								type="number"
								id="sqFt"
								name="sq_ft"
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								defaultValue={`${listing.sq_ft}`}
							/>
						</div>
						<div className="flex flex-col gap-2 sm:col-span-2">
							<label
								className="text-sm text-neutral-500"
								htmlFor="description"
							>
								Description
							</label>
							<textarea
								id="description"
								name="description"
								rows={5}
								className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
								defaultValue={
									listing.description ? `${listing.description}` : ""
								}
							/>
						</div>
					</div>

					<button
						type="submit"
						className="mt-8 w-full cursor-pointer rounded-full bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-500/30 transition-colors hover:bg-blue-700"
					>
						{listingMutation.status === "pending"
							? "Saving..."
							: "Save changes"}
					</button>

					<div className="mt-8 rounded-2xl border border-red-200/80 bg-red-50 px-6 py-5 text-center">
						<div>
							<h3 className="text-base font-semibold text-red-900">
								Delete this listing
							</h3>
							<p className="mt-1 text-sm text-red-700">
								This removes the listing from all pages and cannot be
								undone.
							</p>
						</div>
						{confirmDelete ? (
							<div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center">
								<button
									type="button"
									className="rounded-full px-5 py-2 text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
									onClick={() =>
										deleteMutation.mutate({ data: { listingId: listing.id } })
									}
									disabled={deleteMutation.status === "pending"}
								>
									{deleteMutation.status === "pending"
										? "Deleting..."
										: "Confirm delete"}
								</button>
								<button
									type="button"
									aria-label="Cancel delete listing button"
									className="rounded-full border border-red-200 bg-white px-5 py-2 text-sm font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 cursor-pointer"
									onClick={() => setConfirmDelete(false)}
								>
									Cancel
								</button>
							</div>
						) : (
							<button
								type="button"
								aria-label="Delete listing button"
								className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 cursor-pointer"
								onClick={() => setConfirmDelete(true)}
							>
								Delete listing
							</button>
						)}
					</div>
				</form>
			</div>
		</section>
	);
}
