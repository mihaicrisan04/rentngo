// IMPORTANT: this is a Convex Node Action - required for React Email rendering
"use node";

import { action, internalAction } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { render } from "@react-email/render";
import { components, internal } from "./_generated/api";
import { Resend, vEmailId, type EmailId } from "@convex-dev/resend";
import React from "react";

// Import email templates
import { AdminReservationEmail } from "./emails/templates/AdminReservationEmail";
import { UserReservationEmail } from "./emails/templates/UserReservationEmail";
import { UserTransferEmail } from "./emails/templates/UserTransferEmail";
import { AdminTransferEmail } from "./emails/templates/AdminTransferEmail";
import { CustomerMessageEmail } from "./emails/templates/CustomerMessageEmail";
import {
  CustomerMessageEmailData,
  ReservationEmailData,
  TransferEmailData,
} from "./emails/types";
import {
  additionalChargeCodeValidator,
  customerMessageEmailTypeValidator,
} from "./validators";
import { COMPANY } from "../lib/company";

// Initialize Resend component (testMode: false for production)
export const resend = new Resend(components.resend, { testMode: false });

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || COMPANY.email;
// EMAIL_FROM / EMAIL_SUBJECT_PREFIX are set per Convex deployment so the
// develop environment sends visibly distinct emails (e.g. "Rent'n Go [DEV]"
// with "[DEV] " subjects) from the same verified sender domain.
const FROM_EMAIL =
  process.env.EMAIL_FROM || `${COMPANY.name} <noreply@rngo.ro>`;
const SUBJECT_PREFIX = process.env.EMAIL_SUBJECT_PREFIX || "";

// Validators for email data
const customerInfoValidator = v.object({
  name: v.string(),
  email: v.string(),
  phone: v.string(),
  message: v.optional(v.string()),
  flightNumber: v.optional(v.string()),
});

const vehicleInfoValidator = v.object({
  make: v.string(),
  model: v.string(),
  year: v.optional(v.number()),
  type: v.optional(v.string()),
  seats: v.optional(v.number()),
  transmission: v.optional(v.string()),
  fuelType: v.optional(v.string()),
  features: v.optional(v.array(v.string())),
});

const rentalDetailsValidator = v.object({
  startDate: v.string(),
  endDate: v.string(),
  pickupTime: v.string(),
  restitutionTime: v.string(),
  pickupLocation: v.string(),
  restitutionLocation: v.string(),
  numberOfDays: v.number(),
  includedKm: v.optional(v.number()),
  extraKilometers: v.optional(v.number()),
});

const pricingDetailsValidator = v.object({
  pricePerDay: v.number(),
  totalPrice: v.number(),
  paymentMethod: v.string(),
  promoCode: v.optional(v.string()),
  discountAmount: v.optional(v.number()),
  // True when the discount came from the affiliate program (referral link or
  // referrer tier reward) rather than a typed coupon code — changes the label
  isReferralDiscount: v.optional(v.boolean()),
  // Wallet credit spent on the booking; totalPrice stays pre-credit, so the
  // amount due is totalPrice - walletCreditApplied
  walletCreditApplied: v.optional(v.number()),
  additionalCharges: v.optional(
    v.array(
      v.object({
        description: v.optional(v.string()),
        code: v.optional(additionalChargeCodeValidator),
        params: v.optional(
          v.record(v.string(), v.union(v.string(), v.number())),
        ),
        amount: v.number(),
      }),
    ),
  ),
  isSCDWSelected: v.optional(v.boolean()),
  deductibleAmount: v.optional(v.number()),
  protectionCost: v.optional(v.number()),
});

// "Recommend a friend" block; omitted entirely while the referral program is
// off, so a disabled program sends the email exactly as before
const referralBlockValidator = v.union(
  v.object({ kind: v.literal("affiliate"), code: v.string() }),
  v.object({ kind: v.literal("guest") }),
);

// Send reservation confirmation emails (admin + customer)
export const sendReservationConfirmationEmail = internalAction({
  args: {
    reservationNumber: v.number(),
    customerInfo: customerInfoValidator,
    vehicleInfo: vehicleInfoValidator,
    rentalDetails: rentalDetailsValidator,
    pricingDetails: pricingDetailsValidator,
    referral: v.optional(referralBlockValidator),
    locale: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const emailData: ReservationEmailData = {
      reservationNumber: args.reservationNumber,
      customerInfo: args.customerInfo,
      vehicleInfo: args.vehicleInfo as ReservationEmailData["vehicleInfo"],
      rentalDetails: args.rentalDetails,
      pricingDetails:
        args.pricingDetails as ReservationEmailData["pricingDetails"],
      referral: args.referral,
      locale: (args.locale === "ro" ? "ro" : "en") as "en" | "ro",
    };

    try {
      // Render admin email
      const adminHtml = await render(
        AdminReservationEmail({ data: emailData }) as React.ReactElement,
      );

      // Send admin notification email
      await resend.sendEmail(ctx, {
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: `${SUBJECT_PREFIX}New reservation request #${args.reservationNumber}`,
        html: adminHtml,
        replyTo: [args.customerInfo.email],
      });

      // Render user email
      const userHtml = await render(
        UserReservationEmail({ data: emailData }) as React.ReactElement,
      );

      // Send user confirmation email
      await resend.sendEmail(ctx, {
        from: FROM_EMAIL,
        to: [args.customerInfo.email],
        subject: `${SUBJECT_PREFIX}Request submitted #${args.reservationNumber}`,
        html: userHtml,
        replyTo: [COMPANY.email],
      });

      console.log(
        `Reservation confirmation emails sent for #${args.reservationNumber}`,
      );
    } catch (error) {
      console.error("Error sending reservation emails:", error);
      throw error;
    }
  },
});

// Transfer email validators
const transferLocationValidator = v.object({
  address: v.string(),
});

const transferVehicleInfoValidator = v.object({
  make: v.string(),
  model: v.string(),
  year: v.optional(v.number()),
  type: v.optional(v.string()),
  seats: v.optional(v.number()),
  transmission: v.optional(v.string()),
  fuelType: v.optional(v.string()),
});

const transferPricingDetailsValidator = v.object({
  baseFare: v.number(),
  distancePrice: v.number(),
  totalPrice: v.number(),
  pricePerKm: v.number(),
  promoCode: v.optional(v.string()),
  discountAmount: v.optional(v.number()),
  isReferralDiscount: v.optional(v.boolean()),
  walletCreditApplied: v.optional(v.number()),
});

// Send transfer confirmation emails (customer + admin)
export const sendTransferConfirmationEmail = internalAction({
  args: {
    transferNumber: v.number(),
    customerInfo: customerInfoValidator,
    vehicleInfo: transferVehicleInfoValidator,
    pickupLocation: transferLocationValidator,
    dropoffLocation: transferLocationValidator,
    pickupDate: v.string(),
    pickupTime: v.string(),
    returnDate: v.optional(v.string()),
    returnTime: v.optional(v.string()),
    transferType: v.string(),
    passengers: v.number(),
    luggageCount: v.optional(v.number()),
    distanceKm: v.number(),
    estimatedDurationMinutes: v.number(),
    pricingDetails: transferPricingDetailsValidator,
    paymentMethod: v.string(),
    referral: v.optional(referralBlockValidator),
    locale: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const locale = (args.locale === "ro" ? "ro" : "en") as "en" | "ro";

    const emailData: TransferEmailData = {
      transferNumber: args.transferNumber,
      customerInfo: args.customerInfo,
      vehicleInfo: args.vehicleInfo as TransferEmailData["vehicleInfo"],
      pickupLocation: args.pickupLocation,
      dropoffLocation: args.dropoffLocation,
      pickupDate: args.pickupDate,
      pickupTime: args.pickupTime,
      returnDate: args.returnDate,
      returnTime: args.returnTime,
      transferType: args.transferType as "one_way" | "round_trip",
      passengers: args.passengers,
      luggageCount: args.luggageCount,
      distanceKm: args.distanceKm,
      estimatedDurationMinutes: args.estimatedDurationMinutes,
      pricingDetails: args.pricingDetails,
      paymentMethod: args.paymentMethod as
        | "cash_on_delivery"
        | "card_on_delivery"
        | "card_online",
      referral: args.referral,
      locale,
    };

    try {
      // Render admin transfer email
      const adminHtml = await render(
        AdminTransferEmail({ data: emailData, locale }) as React.ReactElement,
      );

      // Send admin notification email
      await resend.sendEmail(ctx, {
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: `${SUBJECT_PREFIX}New Transfer Booking #${args.transferNumber}`,
        html: adminHtml,
        replyTo: [args.customerInfo.email],
      });

      // Render user transfer email
      const userHtml = await render(
        UserTransferEmail({ data: emailData, locale }) as React.ReactElement,
      );

      // Send customer confirmation email
      await resend.sendEmail(ctx, {
        from: FROM_EMAIL,
        to: [args.customerInfo.email],
        subject:
          locale === "ro"
            ? `${SUBJECT_PREFIX}Cerere trimisă #${args.transferNumber}`
            : `${SUBJECT_PREFIX}Request submitted #${args.transferNumber}`,
        html: userHtml,
        replyTo: [COMPANY.email],
      });

      console.log(
        `Transfer confirmation emails sent for #${args.transferNumber}`,
      );
    } catch (error) {
      console.error("Error sending transfer emails:", error);
      throw error;
    }
  },
});

// Manual admin email to a reservation's customer ("Send Email" in the admin
// reservations table). Recipient and summary are read from the stored booking.
export const sendCustomerReservationEmail = action({
  args: {
    reservationId: v.id("reservations"),
    emailType: customerMessageEmailTypeValidator,
    subject: v.string(),
    message: v.string(),
  },
  returns: v.object({ emailId: vEmailId, recipient: v.string() }),
  handler: async (
    ctx,
    args,
  ): Promise<{ emailId: EmailId; recipient: string }> => {
    const subject = args.subject.trim();
    const message = args.message.trim();
    if (!subject || !message) {
      throw new ConvexError("Subject and message are required");
    }

    const {
      customerEmail,
      summary,
    }: { customerEmail: string; summary: CustomerMessageEmailData["summary"] } =
      await ctx.runQuery(internal.reservations.getCustomerEmailContext, {
        reservationId: args.reservationId,
      });

    try {
      const html = await render(
        CustomerMessageEmail({
          data: { emailType: args.emailType, subject, message, summary },
        }) as React.ReactElement,
      );
      const emailId = await resend.sendEmail(ctx, {
        from: FROM_EMAIL,
        to: [customerEmail],
        subject: `${SUBJECT_PREFIX}${subject}`,
        html,
        replyTo: [COMPANY.email],
      });
      console.log(
        `Customer ${args.emailType} email queued for reservation #${summary.reference} (${emailId})`,
      );
      return { emailId, recipient: customerEmail };
    } catch (error) {
      console.error("Error sending customer reservation email:", error);
      throw new ConvexError(
        "The email could not be queued. Try again, or check the Convex logs.",
      );
    }
  },
});
