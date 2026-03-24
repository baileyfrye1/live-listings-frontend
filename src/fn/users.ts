import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { AllAgentsSchema, UserSchema } from "@/schemas/userSchemas";

export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			return null;
		}

		const res = await fetch(
			`${process.env.SERVER_URL as string}/users/profile`,
			{
				method: "GET",
				headers: {
					"X-Session-Token": sessionId,
				},
			},
		);

		if (res.status === 401 || res.status === 403) {
			return null;
		}

		if (!res.ok) {
			throw new Error(`Error fetching current user: ${res.status}`);
		}

		const json = await res.json();

		const parsedData = await UserSchema.safeParseAsync(json);

		if (!parsedData.success) {
			return null;
		}

		return parsedData.data;
	},
);

export const currentUserQueryOptions = () => {
	return queryOptions({
		queryKey: ["currentUser"],
		queryFn: () => getCurrentUserFn(),
	});
};

export const handleUpdateProfile = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { firstName: string; lastName: string; email: string; role: string }) =>
			d,
	)
	.handler(async ({ data }) => {
		const headers = getRequestHeaders();
		const cookie = headers.get("cookie");

		const sessionMatch = cookie?.match(/session=([^;]+)/);
		const sessionId = sessionMatch?.[1];

		if (!sessionId) {
			throw new Error("No session cookie");
		}

		const res = await fetch(
			`${process.env.SERVER_URL as string}/users/profile`,
			{
				method: "PATCH",
				headers: {
					"X-Session-Token": sessionId,
				},
				body: JSON.stringify({
					first_name: data.firstName,
					last_name: data.lastName,
					email: data.email,
					role: data.role,
				}),
			},
		);

		if (!res.ok) {
			return new Response("Error updating profile. Please try again later", {
				status: 400,
			});
		}

		const json = await res.json();

		const setCookie = res.headers.get("set-cookie");

		return new Response(JSON.stringify(json), {
			status: 200,
			headers: setCookie ? { "Set-Cookie": setCookie } : {},
		});
	});

export const allAgentsQueryOptions = () => {
	return queryOptions({
		queryKey: ["agents"],
		queryFn: () => getAllAgents(),
	});
};

const getAllAgents = createServerFn({ method: "GET" }).handler(async () => {
	const res = await fetch(`${process.env.SERVER_URL as string}/agents`, {
		method: "GET",
		credentials: "include",
	});

	if (!res.ok) {
		throw new Error(`Error fetching agents: ${res.status}`);
	}

	const json = await res.json();

	return AllAgentsSchema.parse(json);
});
