import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { allAgentsQueryOptions } from "@/fn/users";

export const Route = createFileRoute("/agents/")({
  component: RouteComponent,
  loader: async ({ context }) =>
    await context.queryClient.ensureQueryData(allAgentsQueryOptions()),
});

function RouteComponent() {
  const { data: agents } = useSuspenseQuery(allAgentsQueryOptions());

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
            Local experts
          </p>
          <h1 className="text-4xl font-serif tracking-tight">
            Meet the agents
          </h1>
        </div>
        <button
          type="button"
          className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700"
        >
          {agents.length} agent{agents.length > 1 && "s"}
        </button>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="rounded-3xl border border-neutral-200/70 bg-white/70 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.08)]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
              {agent.first_name[0]}
              {agent.last_name[0]}
            </div>
            <h2 className="mt-4 text-lg font-semibold">
              {agent.first_name} {agent.last_name}
            </h2>
            <p className="text-sm text-neutral-500">{agent.email}</p>
            <div className="mt-4 rounded-2xl border border-neutral-100 bg-neutral-50 px-3 py-2 text-xs text-neutral-500">
              {agent.listings ? agent.listings.length : 0} active listings
            </div>
            <Link
              to="/agents/$agentId/listings"
              params={{ agentId: agent.id.toString() }}
              className="block text-center mt-4 w-full rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/30"
            >
              View Listings
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
