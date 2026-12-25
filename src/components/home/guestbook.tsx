import { useHydrated } from "@tanstack/react-router";
import { useQuery } from "convex/react";

import { AuthDialog } from "@/components/auth-dialog";
import { Comments } from "@/components/comments";
import { HOME_COPY } from "@/content/copy";
import { authClient } from "@/lib/auth-client";

import { api } from "../../../convex/_generated/api";

/** A single quiet button until someone has signed in or signed the book. */
export const Guestbook = () => {
  const hydrated = useHydrated();
  const { data: session } = authClient.useSession();
  const comments = useQuery(api.comments.list, {});
  const hasThread = Boolean(comments?.length) || Boolean(session?.user);
  if (hydrated && hasThread) {
    return (
      <div className="w-full">
        <Comments compact title={HOME_COPY.closing.guestbookHeading} />
      </div>
    );
  }
  return (
    <div
      className="[&>button]:border-border [&>button]:bg-control [&>button]:text-foreground [&>button]:hover:bg-accent"
      data-testid="comments-thread"
    >
      <AuthDialog triggerLabel={HOME_COPY.closing.guestbookButton} />
    </div>
  );
};
