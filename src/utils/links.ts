import { uuidv7 } from "zod";

export const links = [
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
  },
  {
    id: uuidv7(),
    title: "Agents",
    href: "/agents",
    requiresAuth: false,
  },
];
