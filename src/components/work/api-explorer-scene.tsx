import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import {
  charge,
  getRequest,
  getResponse,
  OPENING_BALANCE,
  openingLedger,
  operations,
} from "./api-ledger";
import type { ApiResponse, Ledger, Scope, Surface } from "./api-ledger";
import { Panel, Scene } from "./scene";
import { Segmented } from "./segmented";

const SURFACES = [
  { label: "MCP tool", value: "mcp" },
  { label: "REST", value: "rest" },
] as const satisfies readonly { label: string; value: Surface }[];

const SHOWN_ENTRIES = 3;
const CREDITS = Array.from({ length: OPENING_BALANCE }, (_, index) => index);

const Code = ({ children }: { children: string }) => (
  <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed">
    {children}
  </pre>
);

const Response = ({ response }: { response: ApiResponse | null }) => {
  if (!response) {
    return (
      <p className="p-4 text-muted-foreground text-sm">
        Send the request to see what comes back.
      </p>
    );
  }
  return (
    <div className="fade-in-0 animate-in duration-base">
      <p
        className={cn(
          "px-4 pt-4 font-medium text-sm",
          response.isAllowed ? "text-(--tone-ink)" : "text-destructive"
        )}
      >
        {response.status}
      </p>
      <Code>{response.body}</Code>
    </div>
  );
};

const LedgerPanel = ({
  ledger,
  onReset,
}: {
  ledger: Ledger;
  onReset: () => void;
}) => (
  <Panel>
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-4 py-3">
      <p className="flex items-center gap-3 text-sm">
        <span className="font-medium">{ledger.balance} credits left</span>
        <span aria-hidden="true" className="flex gap-1">
          {CREDITS.map((credit) => (
            <span
              className={cn(
                "h-3.5 w-2 rounded-xs transition-colors duration-base",
                credit < ledger.balance ? "bg-(--tone)" : "bg-fill-2"
              )}
              key={credit}
            />
          ))}
        </span>
      </p>
      <button
        className="flex h-8 items-center gap-1.5 rounded-md px-2 text-muted-foreground text-sm outline-none transition-colors duration-fast hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onReset}
        type="button"
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        Reset
      </button>
    </div>
    <ol className="min-h-32 divide-y">
      {ledger.entries.length === 0 ? (
        <li className="px-4 py-3 text-muted-foreground text-sm">
          No charges yet.
        </li>
      ) : null}
      {ledger.entries.slice(0, SHOWN_ENTRIES).map((entry) => (
        <li
          className="fade-in-0 slide-in-from-top-1 flex animate-in flex-wrap justify-between gap-x-4 px-4 py-3 text-xs duration-base"
          key={entry.id}
        >
          <span className="font-mono">{entry.tool}</span>
          <span className="text-muted-foreground">
            {entry.credits > 0 ? `${entry.credits} prepaid` : null}
            {entry.credits > 0 && entry.metered > 0 ? ", " : null}
            {entry.metered > 0 ? (
              <span className="font-medium text-(--tone-ink)">
                {entry.metered} pay as you go
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  </Panel>
);

export const ApiExplorerScene = () => {
  const [surface, setSurface] = useState<Surface>("mcp");
  const [position, setPosition] = useState(0);
  const [granted, setGranted] = useState<readonly Scope[]>([
    "opportunities:read",
    "documents:read",
  ]);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [ledger, setLedger] = useState(openingLedger);
  const operation = operations[position] ?? operations[0];

  const send = () => {
    const next = getResponse(operation, granted);
    setResponse(next);
    if (next.isAllowed) {
      setLedger((current) => charge(current, operation));
    }
  };

  const toggle = (scope: Scope) => {
    setResponse(null);
    setGranted((current) =>
      current.includes(scope)
        ? current.filter((item) => item !== scope)
        : [...current, scope]
    );
  };

  return (
    <Scene
      caption="Pick a tool, change what the client may do, and send it. Refused calls cost nothing. Names and prices are examples."
      title="One request, two ways in"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
        <div className="flex flex-col gap-6">
          <Segmented
            label="How the client connects"
            onChange={(next) => {
              setSurface(next);
              setResponse(null);
            }}
            options={SURFACES}
            value={surface}
          />
          <ul className="space-y-1">
            {operations.map((item, index) => (
              <li key={item.tool}>
                <button
                  aria-pressed={index === position}
                  className={cn(
                    "flex min-h-11 w-full items-center rounded-md border px-3 text-left font-mono text-xs outline-none transition-colors duration-fast focus-visible:ring-2 focus-visible:ring-ring",
                    index === position
                      ? "border-(--tone)/50 bg-(--tone)/10"
                      : "border-transparent text-muted-foreground hover:bg-fill-1 hover:text-foreground"
                  )}
                  onClick={() => {
                    setPosition(index);
                    setResponse(null);
                  }}
                  type="button"
                >
                  {surface === "mcp"
                    ? item.tool
                    : `${item.method} ${item.path}`}
                </button>
              </li>
            ))}
          </ul>
          <fieldset>
            <legend className="text-muted-foreground text-sm">
              {surface === "mcp" ? "OAuth scopes granted" : "Access granted"}
            </legend>
            <div className="mt-2">
              {operations.map(({ scope }) => (
                <label
                  className="flex min-h-10 cursor-pointer items-center gap-3 font-mono text-xs"
                  key={scope}
                >
                  <input
                    checked={granted.includes(scope)}
                    className="peer sr-only"
                    onChange={() => toggle(scope)}
                    type="checkbox"
                  />
                  <span
                    aria-hidden="true"
                    className="grid size-4.5 place-items-center rounded-sm border bg-raised text-transparent transition-colors duration-fast peer-checked:border-(--tone) peer-checked:bg-(--tone) peer-checked:text-background peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                  >
                    <Check className="size-3.5" />
                  </span>
                  {scope}
                </label>
              ))}
            </div>
          </fieldset>
          <button
            className="group/send flex h-11 items-center justify-center gap-2 rounded-md bg-foreground font-medium text-background text-sm outline-none transition duration-fast hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:active:scale-98"
            onClick={send}
            type="button"
          >
            Send request
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-fast motion-safe:group-hover/send:translate-x-0.5"
            />
          </button>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Panel title="Request">
            <Code>{getRequest(operation, surface)}</Code>
          </Panel>
          <div aria-live="polite">
            <Panel className="min-h-44" title="Response">
              <Response response={response} />
            </Panel>
          </div>
          <LedgerPanel
            ledger={ledger}
            onReset={() => {
              setLedger(openingLedger);
              setResponse(null);
            }}
          />
        </div>
      </div>
    </Scene>
  );
};
