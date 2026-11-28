import * as React from "react";
import type { useUser } from "@clerk/nextjs";
import type { Doc } from "@/convex/_generated/dataModel";

interface ContactFields {
  name: string;
  email: string;
  phone: string;
}

type ClerkUser = ReturnType<typeof useUser>["user"];
type AccountUser = Doc<"users"> | null | undefined;

interface UseContactAutofillOptions<T extends ContactFields> {
  user: ClerkUser;
  currentUser: AccountUser;
  enabled: boolean;
  setContact: React.Dispatch<React.SetStateAction<T>>;
}

/**
 * Fills empty contact fields from the signed-in account whenever the account
 * data changes, without overwriting anything the visitor already typed.
 */
export function useContactAutofill<T extends ContactFields>({
  user,
  currentUser,
  enabled,
  setContact,
}: UseContactAutofillOptions<T>) {
  const [appliedFor, setAppliedFor] = React.useState<
    [ClerkUser, AccountUser, boolean] | null
  >(null);

  if (
    appliedFor === null ||
    appliedFor[0] !== user ||
    appliedFor[1] !== currentUser ||
    appliedFor[2] !== enabled
  ) {
    setAppliedFor([user, currentUser, enabled]);
    if (user && currentUser && enabled) {
      setContact((prev) => ({
        ...prev,
        name: prev.name || currentUser.name || user.fullName || "",
        email:
          prev.email ||
          currentUser.email ||
          user.primaryEmailAddress?.emailAddress ||
          "",
        phone: prev.phone || currentUser.phone || "",
      }));
    }
  }
}
