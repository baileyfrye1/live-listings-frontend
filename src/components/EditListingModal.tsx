import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";
import { updateListing } from "@/fn/listings";
import type { SingleListingType } from "@/schemas/listingSchemas";
import { currencyFormatter, formatPrice } from "@/utils/currencyFormatter";

type EditListingModalProps = {
	setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
	selectedListing: SingleListingType;
	setSelectedListing: React.Dispatch<
		React.SetStateAction<SingleListingType | undefined>
	>;
};

const EditListingModal = ({
	setIsEditing,
	selectedListing,
	setSelectedListing,
}: EditListingModalProps) => {
	const [priceInput, setPriceInput] = useState(
		currencyFormatter.format(Number(selectedListing.price)),
	);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const queryClient = useQueryClient();

	const { mutate: listingMutation, status: mutationStatus } = useMutation({
		mutationFn: updateListing,
		onSuccess: () => {
			setIsEditing(false);
			queryClient.invalidateQueries({
				queryKey: ["listings", "agent", selectedListing.agent_id],
			});
		},
	});

	const handleClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
		if (e.target === e.currentTarget) {
			setIsEditing(false);
			setSelectedListing(undefined);
		}
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const formData = new FormData(e.currentTarget as HTMLFormElement);

		listingMutation({
			data: {
				listingId: selectedListing.id,
				price: Number(
					(formData.get("price") as string).replace(/[^0-9.-]/g, ""),
				),
				beds: Number(formData.get("beds")),
				baths: Number(formData.get("baths")),
				description: formData.get("description") as string,
			},
		});
	};

	return (
		<div
			className="fixed inset-0 z-10 grid place-items-center bg-black/50 px-4 py-6"
			onClick={handleClick}
		>
			<form
				className="w-full max-w-2xl max-h-[calc(100vh-12rem)] overflow-y-auto rounded-3xl border border-neutral-200/70 bg-white p-8 shadow-[0_18px_40px_rgba(0,0,0,0.12)]"
				onSubmit={handleSubmit}
				method="patch"
			>
				<div className="flex items-start justify-between gap-6">
					<div>
						<h2 className="text-2xl font-semibold">Update listing</h2>
						<p className="mt-2 text-sm text-neutral-500">
							{selectedListing
								? selectedListing.address
								: "Edit the details that should appear on this listing."}
						</p>
					</div>
					<button
						type="button"
						onClick={() => {
							setIsEditing(false);
							setSelectedListing(undefined);
						}}
						className="rounded-full border border-neutral-200 p-2 text-neutral-500 transition hover:text-neutral-700 cursor-pointer"
						aria-label="Close update listing"
					>
						<X className="h-4 w-4" />
					</button>
				</div>

				<div className="mt-6 grid gap-4 sm:grid-cols-2">
					<div className="flex flex-col gap-2">
						<label
							className="text-xs uppercase tracking-[0.2em] text-neutral-500"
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
							className="text-xs uppercase tracking-[0.2em] text-neutral-500"
							htmlFor="beds"
						>
							Beds
						</label>
						<input
							type="number"
							id="beds"
							name="beds"
							className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
							defaultValue={`${selectedListing.beds}`}
						/>
					</div>
					<div className="flex flex-col gap-2">
						<label
							className="text-xs uppercase tracking-[0.2em] text-neutral-500"
							htmlFor="baths"
						>
							Baths
						</label>
						<input
							type="number"
							id="baths"
							name="baths"
							className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
							defaultValue={`${selectedListing.baths}`}
						/>
					</div>
					<div className="flex flex-col gap-2">
						<label
							className="text-xs uppercase tracking-[0.2em] text-neutral-500"
							htmlFor="sqFt"
						>
							Sq ft
						</label>
						<input
							type="number"
							id="sqFt"
							name="sq_ft"
							className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
							defaultValue={`${selectedListing.sq_ft}`}
						/>
					</div>
					<div className="flex flex-col gap-2 sm:col-span-2">
						<label
							className="text-xs uppercase tracking-[0.2em] text-neutral-500"
							htmlFor="description"
						>
							Description
						</label>
						<textarea
							id="description"
							name="description"
							rows={4}
							className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
							defaultValue={
								selectedListing.description
									? `${selectedListing.description}`
									: ""
							}
						/>
					</div>
				</div>

				<button
					type="submit"
					className="mt-8 w-full cursor-pointer rounded-full bg-blue-600 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm shadow-blue-500/30 hover:bg-blue-700 transition-colors"
				>
					{mutationStatus === "pending" ? "Saving..." : "Save changes"}
				</button>
				<div className="mt-8 rounded-2xl border border-red-200/80 bg-red-50 px-6 py-5 text-center">
					<div>
						<h3 className="text-base font-semibold text-red-900">
							Delete this listing
						</h3>
						<p className="mt-1 text-sm text-red-700">
							This removes the listing from all dashboards and cannot be undone.
						</p>
					</div>
					{confirmDelete ? (
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center mt-4">
							<button
								type="button"
								className="rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] bg-red-600 text-white hover:bg-red-700 transition colors cursor-pointer"
								aria-label="Confirm delete listing button"
							>
								Confirm Delete
							</button>
							<button
								type="button"
								aria-label="Cancel delete listing button"
								className="rounded-full border border-red-600 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-700 transition-colors hover:border-red-400 hover:text-red-400 cursor-pointer"
								onClick={() => setConfirmDelete(false)}
							>
								Cancel
							</button>
						</div>
					) : (
						<button
							type="button"
							aria-label="Delete listing button"
							className="rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer mt-4"
							onClick={() => setConfirmDelete(true)}
						>
							Delete listing
						</button>
					)}
				</div>
			</form>
		</div>
	);
};

export default EditListingModal;
