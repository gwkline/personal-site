export type Surface = "mcp" | "rest";
export type Scope = "opportunities:read" | "documents:read" | "proposals:write";

export interface Operation {
  args: Record<string, string>;
  credits: number;
  method: "GET" | "POST";
  path: string;
  result: Record<string, string>;
  scope: Scope;
  tool: string;
}

/** Example operations and prices, not GovDash's published ones. */
export const operations: readonly [Operation, ...Operation[]] = [
  {
    args: { query: "health records" },
    credits: 1,
    method: "GET",
    path: "/v1/opportunities",
    result: { due: "21 days", title: "Health records modernization" },
    scope: "opportunities:read",
    tool: "search_opportunities",
  },
  {
    args: { id: "doc_example" },
    credits: 1,
    method: "GET",
    path: "/v1/documents",
    result: { format: "pdf", title: "Statement of work" },
    scope: "documents:read",
    tool: "read_document",
  },
  {
    args: { title: "Cover letter" },
    credits: 3,
    method: "POST",
    path: "/v1/proposals",
    result: { id: "prop_example", status: "draft" },
    scope: "proposals:write",
    tool: "draft_proposal",
  },
];

export interface LedgerEntry {
  /** Units drawn from the prepaid balance. */
  credits: number;
  id: number;
  /** Units billed after the balance ran out. */
  metered: number;
  tool: string;
}

export interface Ledger {
  balance: number;
  entries: readonly LedgerEntry[];
}

export const OPENING_BALANCE = 6;

export const openingLedger: Ledger = { balance: OPENING_BALANCE, entries: [] };

/** Draws on prepaid credits first and meters whatever they cannot cover. */
export const charge = (
  ledger: Ledger,
  { credits: cost, tool }: Operation
): Ledger => {
  const credits = Math.min(ledger.balance, cost);
  return {
    balance: ledger.balance - credits,
    entries: [
      { credits, id: ledger.entries.length + 1, metered: cost - credits, tool },
      ...ledger.entries,
    ],
  };
};

const INDENT = 2;

export const getRequest = (
  { args, method, path, tool }: Operation,
  surface: Surface
): string => {
  if (surface === "mcp") {
    return JSON.stringify(
      {
        id: 1,
        jsonrpc: "2.0",
        method: "tools/call",
        params: { arguments: args, name: tool },
      },
      null,
      INDENT
    );
  }
  return method === "GET"
    ? `GET ${path}?${new URLSearchParams(args)}`
    : `POST ${path}\n\n${JSON.stringify(args, null, INDENT)}`;
};

export interface ApiResponse {
  body: string;
  isAllowed: boolean;
  status: string;
}

export const getResponse = (
  { result, scope }: Operation,
  granted: readonly Scope[]
): ApiResponse => {
  const isAllowed = granted.includes(scope);
  const body = isAllowed ? result : { error: "insufficient_scope", scope };
  return {
    body: JSON.stringify(body, null, INDENT),
    isAllowed,
    status: isAllowed ? "200 OK" : "403 Forbidden",
  };
};
