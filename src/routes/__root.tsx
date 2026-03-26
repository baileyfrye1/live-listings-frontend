import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import AuthContext from "@/contexts/AuthContext";
import { currentUserQueryOptions } from "@/fn/users";
import type { UserType } from "@/schemas/userSchemas";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
  queryClient: QueryClient;
  currentUser: UserType | null;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Live Listings Dashboard",
      },
      {
        name: "description",
        content: "",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),

  beforeLoad: async ({ context }) => {
    let currentUser = null;
    try {
      currentUser = await context.queryClient.ensureQueryData(
        currentUserQueryOptions(),
      );
    } catch {
      currentUser = null;
    }

    context.queryClient.setQueryData(["currentUser"], currentUser);

    return { currentUser };
  },

  shellComponent: RootDocument,
  errorComponent: RootError,
  notFoundComponent: RootNotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const { currentUser } = Route.useRouteContext();

  return (
    <AuthContext initialUser={currentUser}>
      <html lang="en">
        <head>
          <HeadContent />
        </head>
        <body className="min-h-screen bg-[radial-gradient(1200px_circle_at_20%_-10%,_#ffffff_0%,_#f3f5f7_45%,_#eef1f5_100%)] text-neutral-900 ">
          <Navbar />
          <main className="mx-auto w-full max-w-300 px-6 py-10 lg:px-10">
            {children}
          </main>
          <Footer />
          <TanStackDevtools
            config={{
              position: "bottom-right",
            }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
          <Scripts />
        </body>
      </html>
    </AuthContext>
  );
}

function RootError() {
  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-[1200px] items-center justify-center px-6 py-16">
      <div className="rounded-3xl border border-neutral-200/70 bg-white/80 p-10 text-center shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
          Something went wrong
        </p>
        <h1 className="mt-3 text-3xl font-serif tracking-tight">
          We hit a snag. Please try again.
        </h1>
        <p className="mt-3 text-sm text-neutral-500">
          If the issue keeps happening, refresh the page or come back in a few
          minutes.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm shadow-blue-500/30 cursor-pointer"
        >
          Refresh
        </button>
      </div>
    </div>
  );
}

function RootNotFound() {
  return (
    <div className="mx-auto flex min-h-[80vh] w-full max-w-[1200px] items-center justify-center px-6 py-16">
      <div className="rounded-3xl border border-neutral-200/70 bg-white/80 p-10 text-center shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
          Page not found
        </p>
        <h1 className="mt-3 text-3xl font-serif tracking-tight">
          We couldn’t find that page.
        </h1>
        <p className="mt-3 text-sm text-neutral-500">
          Check the URL or head back to the listings to keep exploring.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm shadow-blue-500/30"
        >
          Back to listings
        </a>
      </div>
    </div>
  );
}
