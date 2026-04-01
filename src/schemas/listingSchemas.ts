import { z } from "zod";
import { AgentSchema } from "./userSchemas";

const ListingImage = z.object({
  id: z.number(),
  public_id: z.string(),
  listing_id: z.number(),
  url: z.string(),
  sort_order: z.number(),
  is_primary: z.boolean(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const SingleListingSchema = z.object({
  id: z.number(),
  address: z.string(),
  price: z.number(),
  beds: z.number(),
  baths: z.number(),
  sq_ft: z.number(),
  description: z.string().nullable(),
  agent_id: z.number(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  get agent() {
    return z.nullable(AgentSchema);
  },
  views: z.number(),
  images: z.array(ListingImage).nullable(),
});

export const FavoriteListingSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  listing_id: z.number(),
  listing: SingleListingSchema.nullable(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const AllListingsSchema = z.array(SingleListingSchema);
export const AllFavoritesSchema = z.array(FavoriteListingSchema);
export type SingleListingType = z.infer<typeof SingleListingSchema>;
export type AllListingsType = z.infer<typeof AllListingsSchema>;
export type ListingImageType = z.infer<typeof ListingImage>;
export type FavoriteListingType = z.infer<typeof FavoriteListingSchema>;
export type AllFavoritesType = z.infer<typeof AllFavoritesSchema>;
