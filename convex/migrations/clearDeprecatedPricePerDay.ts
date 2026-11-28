import type { Doc } from "../_generated/dataModel";
import { internalMutation } from "../_generated/server";

type LegacyVehicle = Doc<"vehicles"> & { pricePerDay?: number };

/**
 * Migration to clear the deprecated `pricePerDay` field from all vehicles.
 * If a vehicle has no pricingTiers, one is created from the pricePerDay value.
 * Run this after deploying code changes that no longer use the `pricePerDay` field.
 *
 * Usage: npx convex run migrations/clearDeprecatedPricePerDay
 */
export default internalMutation({
  args: {},
  handler: async (ctx) => {
    const vehicles = await ctx.db.query("vehicles").collect();
    let migrated = 0;
    let created = 0;

    for (const vehicle of vehicles as LegacyVehicle[]) {
      // If no pricingTiers, create from pricePerDay
      if (!vehicle.pricingTiers || vehicle.pricingTiers.length === 0) {
        const price = vehicle.pricePerDay || 50;
        const tiersFromLegacyPrice: Partial<LegacyVehicle> = {
          pricingTiers: [{ minDays: 1, maxDays: 365, pricePerDay: price }],
          pricePerDay: undefined,
        };
        await ctx.db.patch(vehicle._id, tiersFromLegacyPrice);
        created++;
      } else if (vehicle.pricePerDay !== undefined) {
        // Has tiers, just clear legacy field
        const clearPricePerDay: Partial<LegacyVehicle> = {
          pricePerDay: undefined,
        };
        await ctx.db.patch(vehicle._id, clearPricePerDay);
        migrated++;
      }
    }

    return { migrated, created, total: vehicles.length };
  },
});
