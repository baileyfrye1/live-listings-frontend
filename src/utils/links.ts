import { uuidv7, type ZodUUID } from "zod";

type LinkItem = {
  id: ZodUUID;
  title: string;
  href: string;
  requiresAuth: boolean;
  roles?: ("user" | "agent" | "admin")[];
};

export const links: LinkItem[] = [
  {
    id: uuidv7(),
    title: "Listings",
    href: "/",
    requiresAuth: false,
  },
  {
    id: uuidv7(),
    title: "Favorites",
    href: "/favorites",
    requiresAuth: true,
    roles: ["user", "agent", "admin"],
  },
  {
    id: uuidv7(),
    title: "Agents",
    href: "/agents",
    requiresAuth: false,
  },
  {
    id: uuidv7(),
    title: "My Listings",
    href: "/agents/listings-management",
    requiresAuth: true,
    roles: ["agent", "admin"],
  },
];
