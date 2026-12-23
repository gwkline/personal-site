import { Check, X } from "lucide-react";
import { useState } from "react";

import { delayed, PanelHeader } from "@/components/home/govdash-panel";
import { cn } from "@/lib/utils";

const CLIENTS = ["REST", "MCP"] as const;
type Client = (typeof CLIENTS)[number];
const SCOPES = ["read", "write"] as const;
type Scope = (typeof SCOPES)[number];

const STAGGER_MS = 60;

/** One capability each, under the name either kind of client knows it by. */
const TOOLS: { MCP: string; REST: string; scope: Scope }[] = [
  { MCP: "search_documents", REST: "GET /documents", scope: "read" },
  { MCP: "read_document", REST: "GET /documents/:id", scope: "read" },
  { MCP: "create_document", REST: "POST /documents", scope: "write" },
  { MCP: "update_document", REST: "PATCH /documents/:id", scope: "write" },
];

const CHOICE =
  "cursor-pointer rounded-md border px-3 py-2 font-medium text-sm outline-ring outline-offset-2 transition-colors duration-fast focus-visible:outline-2";
const CHOSEN = "border-info bg-info text-info-foreground";
const UNCHOSEN =
  "border-foreground/20 text-muted-foreground hover:border-foreground/40 hover:text-foreground";

const summarise = (granted: readonly Scope[]) => {
  if (granted.length === SCOPES.length) {
    return "Every call goes through.";
  }
  return granted.length === 0
    ? "No scopes, no calls."
    : `Only ${granted.join("")} calls go through.`;
};

/** The same tools over REST or MCP, let through by the scopes on one token. */
export const ApiGate = () => {
  const [client, setClient] = useState<Client>("MCP");
  const [granted, setGranted] = useState<readonly Scope[]>(["read"]);
  const toggle = (scope: Scope) =>
    setGranted(
      granted.includes(scope)
        ? granted.filter((held) => held !== scope)
        : [...granted, scope]
    );

  return (
    <div className="flex h-full flex-col gap-5">
      <PanelHeader action={null}>
        {summarise(granted)} Change what the token allows.
      </PanelHeader>
      <div className="grid flex-1 gap-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
        <div className="flex gap-8 sm:flex-col sm:gap-7">
          <fieldset>
            <legend className="mb-2 text-muted-foreground text-xs">
              Client
            </legend>
            <div className="flex gap-2">
              {CLIENTS.map((name) => (
                <button
                  aria-pressed={client === name}
                  className={cn(CHOICE, client === name ? CHOSEN : UNCHOSEN)}
                  key={name}
                  onClick={() => setClient(name)}
                  type="button"
                >
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-muted-foreground text-xs">
              OAuth scopes
            </legend>
            <div className="flex gap-2">
              {SCOPES.map((scope) => (
                <button
                  aria-pressed={granted.includes(scope)}
                  className={cn(
                    CHOICE,
                    granted.includes(scope) ? CHOSEN : UNCHOSEN
                  )}
                  key={scope}
                  onClick={() => toggle(scope)}
                  type="button"
                >
                  {scope}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <ul className="grid content-start gap-2 sm:content-between">
          {TOOLS.map((tool, index) => {
            const isAllowed = granted.includes(tool.scope);
            return (
              <li
                className="relative overflow-hidden rounded-md border bg-raised"
                key={tool.MCP}
                style={delayed(index * STAGGER_MS)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 origin-left bg-info/20 transition-[scale] delay-(--delay) duration-slow motion-reduce:delay-0",
                    !isAllowed && "scale-x-0"
                  )}
                />
                <span className="relative flex h-12 items-center justify-between gap-3 px-4 sm:h-14">
                  <code
                    className={cn(
                      "truncate text-xs transition-colors duration-base sm:text-sm",
                      !isAllowed && "text-muted-foreground"
                    )}
                  >
                    {tool[client]}
                  </code>
                  <span
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 text-xs",
                      isAllowed ? "text-info" : "text-muted-foreground"
                    )}
                  >
                    {isAllowed ? "allowed" : "refused"}
                    {isAllowed ? (
                      <Check className="size-3.5" />
                    ) : (
                      <X className="size-3.5" />
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
