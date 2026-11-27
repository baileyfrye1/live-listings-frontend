import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import {
	AllFavoritesSchema,
	AllListingsSchema,
	FavoriteListingSchema,
	SingleListingSchema,
} from "@/schemas/listingSchemas";

export const allListingsQueryOptions = () => {
	return queryOptions({
		queryKey: ["listings"],
		queryFn: () => getAllListings(),
	});
};

export const listingByIdQueryOptions = (listingId: number) => {
	return queryOptions({
		queryKey: ["listings", listingId],
		queryFn: () => getListingById({ data: { listingId } }),
	});
};

export const listingsByAgentIdQueryOptions = (agentId: number) => {
	return queryOptions({
		queryKey: ["listings", "agent", agentId],
		queryFn: () => getListingsByAgentId({ data: { agentId } }),
	});
};

const getAllListings = createServerFn({ method: "GET" }).handler(async () => {
	const res = await fetch(`${process.env.SERVER_URL}/listings`, {
		method: "GET",
		credentials: "include",
	});

	if (!res.ok) {
		throw new Error(`Error fetching all listings: ${res.status}`);
	}

	const json = await res.json();

	return AllListingsSchema.parse(json);
});

const getListingById = createServerFn({ method: "GET" })
	.inputValidator((d: { listingId: number }) => d)
	.handler(async ({ data }) => {
		const res = await fetch(
			`${process.env.SERVER_URL}/listings/${data.listingId}`,
			{
				method: "GET",
				credentials: "include",
			},
		);

		if (!res.ok) {
			throw new Error(`Error fetching listing: ${res.status}`);
		}

		const json = await res.json();

		return SingleListingSchema.parse(json);
	});

const getListingsByAgentId = createServerFn({ method: "GET" })
	.inputValidator((d: { agentId: number }) => d)
	.handler(async ({ data }) => {
		const res = await fetch(
			`${process.env.SERVER_URL}/agents/${data.agentId}/listings`,
			{
				method: "GET",
				credentials: "include",
			},
		);

		if (!res.ok) {
			throw new Error(`Error fetching agent listings: ${res.status}`);
		}

		const json = await res.json();

		return AllListingsSchema.parse(json);
	});

export const updateListing = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			listingId: number;
			price?: number;
			beds?: number;
			baths?: number;
			description?: string | null;
			address?: string;
			sq_ft?: number;
		}) => d,
	)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		const payload: Record<string, unknown> = {};

		if (typeof data.price === "number") payload.price = data.price;
		if (typeof data.beds === "number") payload.beds = data.beds;
		if (typeof data.baths === "number") payload.baths = data.baths;
		if (typeof data.sq_ft === "number") payload.sq_ft = data.sq_ft;
		if (typeof data.address === "string") payload.address = data.address;
		if (typeof data.description !== "undefined") {
			payload.description = data.description;
		}

		const res = await fetch(
			`${process.env.SERVER_URL}/listings/${data.listingId}`,
			{
				method: "PATCH",
				credentials: "include",
				headers: {
					"X-Session-Token": sessionId,
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			},
		);

		if (!res.ok) {
			throw new Error(`Error updating listing: ${res.status}`);
		}

		const json = await res.json();

		return SingleListingSchema.parse(json);
	});

export const deleteListing = createServerFn({ method: "POST" })
	.inputValidator((d: { listingId: number }) => d)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		const res = await fetch(
			`${process.env.SERVER_URL}/listings/${data.listingId}`,
			{
				method: "DELETE",
				credentials: "include",
				headers: {
					"X-Session-Token": sessionId,
				},
			},
		);

		if (!res.ok) {
			throw new Error(`Error deleting listing: ${res.status}`);
		}

		return { listingId: data.listingId };
	});

export const favoriteListingsQueryOptions = () => {
	return queryOptions({
		queryKey: ["favorites"],
		queryFn: () => getUserFavorites(),
	});
};

const getUserFavorites = createServerFn({ method: "GET" }).handler(async () => {
	const headers = getRequestHeaders();
	const cookie = headers.get("cookie");

	const sessionMatch = cookie?.match(/session=([^;]+)/);
	const sessionId = sessionMatch?.[1];

	if (!sessionId) {
		return [];
	}

	const res = await fetch(`${process.env.SERVER_URL}/favorites`, {
		method: "GET",
		credentials: "include",
		headers: {
			"X-Session-Token": sessionId,
		},
	});

	if (!res.ok) {
		throw new Error(`Error fetching all favorites: ${res.status}`);
	}

	const json = await res.json();

	return AllFavoritesSchema.parse(json);
});

export const createFavorite = createServerFn({ method: "POST" })
	.inputValidator((d: { listingId: number }) => d)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		const res = await fetch(`${process.env.SERVER_URL}/favorites`, {
			method: "POST",
			credentials: "include",
			headers: {
				"X-Session-Token": sessionId,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				listing_id: data.listingId,
			}),
		});

		if (!res.ok) {
			throw new Error(`Error creating favorite: ${res.status}`);
		}

		const json = await res.json();

		return FavoriteListingSchema.parse(json);
	});

export const toggleFavorite = createServerFn({ method: "POST" })
	.inputValidator((d: { listingId: number; isFavorited: boolean }) => d)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		if (data.isFavorited) {
			const res = await fetch(
				`${process.env.SERVER_URL}/favorites/${data.listingId}`,
				{
					method: "DELETE",
					credentials: "include",
					headers: {
						"X-Session-Token": sessionId,
					},
				},
			);

			if (!res.ok) {
				throw new Error(`Error deleting favorite: ${res.status}`);
			}

			return { listingId: data.listingId, isFavorited: false };
		}

		const res = await fetch(`${process.env.SERVER_URL}/favorites`, {
			method: "POST",
			credentials: "include",
			headers: {
				"X-Session-Token": sessionId,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				listing_id: data.listingId,
			}),
		});

		if (!res.ok) {
			throw new Error(`Error creating favorite: ${res.status}`);
		}

		return { listingId: data.listingId, isFavorited: true };
	});

export const deleteFavorite = createServerFn({ method: "POST" })
	.inputValidator((d: { listingId: number }) => d)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		const res = await fetch(
			`${process.env.SERVER_URL}/favorites/${data.listingId}`,
			{
				method: "DELETE",
				credentials: "include",
				headers: {
					"X-Session-Token": sessionId,
				},
			},
		);

		if (!res.ok) {
			throw new Error(`Error deleting favorite: ${res.status}`);
		}

		return { listingId: data.listingId };
	});
