import type { Doc } from "../_generated/dataModel";
import { internalMutation } from "../_generated/server";

type LegacyVehicle = Doc<"vehicles"> & { class?: string };

/**
 * Migration to clear the deprecated `class` field from all vehicles.
 * Run this after deploying code changes that no longer use the `class` field.
 *
 * Usage: npx convex run migrations/clearDeprecatedClassField
 */
export default internalMutation({
  args: {},
  handler: async (ctx) => {
    const vehicles = await ctx.db.query("vehicles").collect();
    let updated = 0;

    for (const vehicle of vehicles as LegacyVehicle[]) {
      if (vehicle.class !== undefined) {
        const clearClass: Partial<LegacyVehicle> = { class: undefined };
        await ctx.db.patch(vehicle._id, clearClass);
        updated++;
      }
    }

    return { updated, total: vehicles.length };
  },
});
