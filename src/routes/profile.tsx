import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { handleAuthRoute } from "@/fn/auth";
import { handleUpdateProfile } from "@/fn/users";

export const Route = createFileRoute("/profile")({
  beforeLoad: async () => await handleAuthRoute(),
  component: RouteComponent,
});

function RouteComponent() {
  const { user } = useAuth();
  const { mutate: profileMutation, status: mutationStatus } = useMutation({
    mutationFn: handleUpdateProfile,
    onSuccess: () => {},
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget as HTMLFormElement);

    profileMutation({
      data: {
        firstName: formData.get("firstName") as string,
        lastName: formData.get("lastName") as string,
        email: formData.get("email") as string,
        role: formData.get("role") as string,
      },
    });
  };

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-[1200px] items-center justify-center px-6 py-16">
      <div className="grid w-full gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="hidden flex-col justify-center gap-4 lg:flex">
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Profile settings
          </p>
          <h1 className="text-4xl font-serif tracking-tight">
            Keep your details up to date
          </h1>
          <p className="text-sm text-neutral-500">
            Update your name, email, or role to personalize your experience.
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          method="post"
          className="rounded-3xl border border-neutral-200/70 bg-white/80 p-8 shadow-[0_18px_40px_rgba(0,0,0,0.08)]"
        >
          <h1 className="text-2xl font-semibold">Update profile</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Changes sync with your account immediately.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                className="text-xs uppercase tracking-[0.2em] text-neutral-500"
                htmlFor="firstName"
              >
                First name
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                defaultValue={user?.first_name ?? ""}
                className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label
                className="text-xs uppercase tracking-[0.2em] text-neutral-500"
                htmlFor="lastName"
              >
                Last name
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                defaultValue={user?.last_name ?? ""}
                className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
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
              defaultValue={user?.email ?? ""}
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
            />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <label
              className="text-xs uppercase tracking-[0.2em] text-neutral-500"
              htmlFor="role"
            >
              Role
            </label>
            <select
              name="role"
              id="role"
              defaultValue={user?.role ?? ""}
              className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm"
            >
              <option value="">Select a role</option>
              <option value="user">User</option>
              <option value="agent">Agent</option>
            </select>
          </div>
          <button
            type="submit"
            className="mt-8 w-full rounded-full bg-blue-600 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm shadow-blue-500/30 cursor-pointer"
            disabled={mutationStatus === "pending"}
          >
            {mutationStatus === "pending" ? "Submitting..." : "Save changes"}
          </button>
        </form>
      </div>
    </section>
  );
}
