import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import type { UserType } from "@/schemas/userSchemas";

export const handleLogin = createServerFn({ method: "POST" })
  .inputValidator((d: { email: string; password: string }) => d)
  .handler(async ({ data }) => {
    const res = await fetch(`${process.env.SERVER_URL as string}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: data.email, password: data.password }),
    });

    if (!res.ok) {
      return new Response("Error logging in. Please try again later", {
        status: 400,
      });
    }

    const json: UserType = await res.json();

    const setCookie = res.headers.get("set-cookie");

    return new Response(JSON.stringify(json), {
      status: 200,
      headers: setCookie ? { "Set-Cookie": setCookie } : {},
    });
  });

export const handleRegister = createServerFn({ method: "POST" })
  .inputValidator(
    (d: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const res = await fetch(
      `${process.env.SERVER_URL as string}/auth/register`,
      {
        method: "POST",
        body: JSON.stringify({
          first_name: data.firstName,
          last_name: data.lastName,
          email: data.email,
          password: data.password,
        }),
      },
    );

    if (!res.ok) {
      return new Response("Error creating account. Please try again later", {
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

export const handleLogout = createServerFn({ method: "POST" }).handler(
  async () => {
    const headers = getRequestHeaders();
    const cookie = headers.get("cookie");

    const sessionMatch = cookie?.match(/session=([^;]+)/);
    const sessionId = sessionMatch?.[1];

    if (!sessionId) {
      throw new Error("No session cookie");
    }

    const res = await fetch(`${process.env.SERVER_URL}/auth/logout`, {
      method: "POST",
      headers: {
        "X-Session-Token": sessionId,
      },
    });

    if (!res.ok) {
      return new Response("Error logging out. Please try again", {
        status: 500,
      });
    }

    const json = await res.json();

    const setCookie = res.headers.get("set-cookie");

    return new Response(JSON.stringify(json), {
      status: 200,
      headers: setCookie ? { "Set-Cookie": setCookie } : {},
    });
  },
);

export const handleAuthRoute = createServerFn({ method: "GET" }).handler(
  async () => {
    const headers = getRequestHeaders();
    const cookie = headers.get("cookie");

    const sessionMatch = cookie?.match(/session=([^;]+)/);
    const sessionId = sessionMatch?.[1];

    if (!sessionId) {
      throw redirect({ to: "/" });
    }

    const res = await fetch(`${process.env.SERVER_URL}/users/profile`, {
      method: "GET",
      headers: {
        "X-Session-Token": sessionId,
      },
    });

    if (!res.ok) {
      throw redirect({ to: "/" });
    }
  },
);
