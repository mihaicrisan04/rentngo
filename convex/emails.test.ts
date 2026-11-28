// @vitest-environment edge-runtime
/// <reference types="vite/client" />
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ConvexError } from "convex/values";
import { convexTest } from "convex-test";
import resendTest from "@convex-dev/resend/test";
import schema from "./schema";
import { api } from "./_generated/api";
import { resend } from "./emails";

// The Resend client reads its key when convex/emails.ts is imported, so the
// stub has to be in place before the imports run (CI has no RESEND_API_KEY).
vi.hoisted(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
});

const modules = import.meta.glob("./**/*.ts");

const ADMIN_CLERK_ID = "user_admin";
const RENTER_CLERK_ID = "user_renter";
const CUSTOMER_EMAIL = "delivered@resend.dev";

async function setup() {
  const t = convexTest(schema, modules);
  resendTest.register(t);

  const reservationId = await t.run(async (ctx) => {
    await ctx.db.insert("users", {
      name: "Admin",
      email: "admin@rngo.ro",
      clerkId: ADMIN_CLERK_ID,
      role: "admin",
    });
    await ctx.db.insert("users", {
      name: "Renter",
      email: "renter@example.com",
      clerkId: RENTER_CLERK_ID,
      role: "renter",
    });
    const vehicleId = await ctx.db.insert("vehicles", {
      make: "Skoda",
      model: "Octavia",
      year: 2024,
      status: "available",
    });
    return await ctx.db.insert("reservations", {
      reservationNumber: 1042,
      vehicleId,
      startDate: Date.UTC(2026, 11, 10, 10),
      endDate: Date.UTC(2026, 11, 14, 10),
      pickupTime: "10:00",
      restitutionTime: "12:30",
      pickupLocation: "Cluj Airport",
      restitutionLocation: "Cluj City Center",
      paymentMethod: "cash_on_delivery",
      status: "pending",
      totalPrice: 245.5,
      customerInfo: {
        name: "Ana Pop",
        email: CUSTOMER_EMAIL,
        phone: "+40700000000",
      },
      isSCDWSelected: false,
      deductibleAmount: 500,
    });
  });

  return { t, reservationId };
}

const sendArgs = {
  emailType: "confirmation" as const,
  subject: "Reservation Confirmed",
  message: "Dear Ana,\nYour booking is confirmed <b>today</b>.",
};

describe("sendCustomerReservationEmail", () => {
  beforeEach(() => {
    // The component schedules a batch send; fake timers keep it from running
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it("queues the email to the stored customer for an admin", async () => {
    const { t, reservationId } = await setup();

    const result = await t
      .withIdentity({ subject: ADMIN_CLERK_ID })
      .action(api.emails.sendCustomerReservationEmail, {
        reservationId,
        ...sendArgs,
      });

    expect(result.recipient).toBe(CUSTOMER_EMAIL);

    const email = await t.run((ctx) => resend.get(ctx, result.emailId));
    expect(email).toMatchObject({
      from: "Rent'n Go <noreply@rngo.ro>",
      to: [CUSTOMER_EMAIL],
      subject: "Reservation Confirmed",
      replyTo: ["office@rngo.ro"],
      status: "waiting",
    });
    expect(email?.html).toContain("Reservation Confirmation");
    expect(email?.html).toContain(
      "Dear Ana,<br/>Your booking is confirmed &lt;b&gt;today&lt;/b&gt;.",
    );
    expect(email?.html).toContain("#1042");
    expect(email?.html).toContain("Skoda Octavia (2024)");
    expect(email?.html).toContain("10 December 2026 - 14 December 2026");
    expect(email?.html).toContain("Cluj Airport at 10:00");
    expect(email?.html).toContain("Cluj City Center at 12:30");
    expect(email?.html).toContain("€245.50");
  });

  it("rejects a signed-in non-admin", async () => {
    const { t, reservationId } = await setup();

    const attempt = t
      .withIdentity({ subject: RENTER_CLERK_ID })
      .action(api.emails.sendCustomerReservationEmail, {
        reservationId,
        ...sendArgs,
      });

    await expect(attempt).rejects.toBeInstanceOf(ConvexError);
    await expect(attempt).rejects.toThrow("User not authorized (admin only).");
  });

  it("reports a send failure as a ConvexError", async () => {
    const { t, reservationId } = await setup();
    const sendEmail = vi
      .spyOn(resend, "sendEmail")
      .mockRejectedValueOnce(new Error("component unavailable"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const attempt = t
      .withIdentity({ subject: ADMIN_CLERK_ID })
      .action(api.emails.sendCustomerReservationEmail, {
        reservationId,
        ...sendArgs,
      });

    await expect(attempt).rejects.toBeInstanceOf(ConvexError);
    await expect(attempt).rejects.toThrow("The email could not be queued");
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it("rejects an anonymous caller", async () => {
    const { t, reservationId } = await setup();

    await expect(
      t.action(api.emails.sendCustomerReservationEmail, {
        reservationId,
        ...sendArgs,
      }),
    ).rejects.toThrow(/not authenticated/);
  });

  it("rejects a blank subject or message before sending", async () => {
    const { t, reservationId } = await setup();
    const admin = t.withIdentity({ subject: ADMIN_CLERK_ID });

    await expect(
      admin.action(api.emails.sendCustomerReservationEmail, {
        reservationId,
        ...sendArgs,
        message: "   ",
      }),
    ).rejects.toThrow("Subject and message are required");
  });

  it("rejects a missing reservation", async () => {
    const { t, reservationId } = await setup();
    await t.run((ctx) => ctx.db.delete(reservationId));

    await expect(
      t
        .withIdentity({ subject: ADMIN_CLERK_ID })
        .action(api.emails.sendCustomerReservationEmail, {
          reservationId,
          ...sendArgs,
        }),
    ).rejects.toThrow("Reservation not found");
  });
});
