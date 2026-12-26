import { useHydrated } from "@tanstack/react-router";
import { useQuery } from "convex/react";

import { AuthDialog } from "@/components/auth-dialog";
import { Comments } from "@/components/comments";
import { HOME_COPY } from "@/content/copy";
import { authClient } from "@/lib/auth-client";

import { api } from "../../../convex/_generated/api";

/** One quiet line until someone has signed in or signed the book. */
export const Guestbook = () => {
  const hydrated = useHydrated();
  const { data: session } = authClient.useSession();
  const comments = useQuery(api.comments.list, {});
  const hasThread = Boolean(comments?.length) || Boolean(session?.user);
  if (hydrated && hasThread) {
    return <Comments compact title={HOME_COPY.closing.guestbookHeading} />;
  }
  return (
    <div
      className="flex items-center justify-between gap-6 [&>button]:border-border [&>button]:bg-control [&>button]:text-foreground [&>button]:hover:bg-accent"
      data-testid="comments-thread"
    >
      <p className="text-muted-foreground text-sm">
        {HOME_COPY.closing.guestbookPrompt}
      </p>
      <AuthDialog triggerLabel={HOME_COPY.closing.guestbookSignIn} />
    </div>
  );
};
