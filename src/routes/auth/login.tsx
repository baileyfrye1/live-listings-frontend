import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { handleLogin } from "@/fn/auth";
import type { UserType } from "@/schemas/userSchemas";

export const Route = createFileRoute("/auth/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setIsLoggedIn } = useAuth();

  const { mutate: loginMutation, status: mutationStatus } = useMutation({
    mutationFn: useServerFn(handleLogin),
    onSuccess: async (res: Response) => {
      const user = (await res.json()) as UserType;
      setUser(user);
      setIsLoggedIn(true);

      queryClient.setQueryData(["currentUser"], user);

      await router.invalidate();
      router.navigate({ to: "/" });
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);

    loginMutation({
      data: {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      },
    });
  };

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-300 items-center justify-center px-6 py-16">
      <div className="grid w-full gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="hidden flex-col justify-center gap-4 lg:flex">
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Welcome back
          </p>
          <h1 className="text-4xl font-serif tracking-tight">
            Sign in to keep your listings close
          </h1>
          <p className="text-sm text-neutral-500">
            Save favorites, track price drops, and stay ahead with live
            notifications.
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          method="post"
          className="rounded-3xl border border-neutral-200/70 bg-white/80 p-8 shadow-[0_18px_40px_rgba(0,0,0,0.08)]"
        >
          <h1 className="text-2xl font-semibold">Log in</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Enter your credentials to continue.
          </p>
          <div className="mt-6 flex flex-col gap-4">
            <label
              className="text-xs uppercase tracking-[0.2em] text-neutral-500"
              htmlFor="email"
            >
              Email
            </label>
            <input
              type="text"
              id="email"
              name="email"
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
              placeholder="you@email.com"
            />
            <label
              className="text-xs uppercase tracking-[0.2em] text-neutral-500"
              htmlFor="password"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="mt-8 w-full rounded-full bg-blue-600 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm shadow-blue-500/30 cursor-pointer"
            disabled={mutationStatus === "pending"}
          >
            {mutationStatus === "pending" ? "Logging in..." : "Log in"}
          </button>
          <p className="mt-6 text-sm text-neutral-500">
            New here?{" "}
            <Link to="/auth/register" className="text-blue-600">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
