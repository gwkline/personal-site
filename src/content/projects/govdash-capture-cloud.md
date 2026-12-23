---
title: "GovDash Engineering"
role: "Head of Engineering @ GovDash"
period: "May 2024 – Present"
summary: "I lead engineering at GovDash and build its core systems: the agent runtime, the public API and MCP server, the software factory behind every change, and the frontend."
tech:
  - TypeScript
  - Effect
  - React
  - PostgreSQL
  - MCP
  - Temporal
type: work
highlighted: true
---

## Agent harness: one request, one lifetime

Dash Agents run on a harness built with Effect. Model calls and database queries share one typed runtime, so errors, retries, and cleanup are part of the program instead of something each caller has to remember.

Agents work inside persistent cloud sandboxes. Files outlive a single request, so the next one can pick up where the last one stopped.

Cancellation travels the whole way down. When someone presses stop, the signal reaches the model stream, the query, and the sandbox command, and nothing keeps working on an answer nobody is waiting for.

## Public API: a front door for people and agents

GovDash is also something other software can call. The Public API serves customer integrations, and a public MCP server gives AI clients tools they can use, with OAuth deciding what each one may touch.

Usage lands in a billing ledger that handles both prepaid credits and pay-as-you-go, so what a request did and what it cost stay connected.

## Software factory: the repo helps maintain itself

Fast teams need a short path from an idea to production. I consolidated repositories, moved linting from ESLint and Biome to oxlint, and cut feature flags back to the ones still making a decision.

Then I automated the chores. Workflows hunt flaky tests, triage alerts, and open fixes, so a problem arrives with its evidence and a proposed change attached.

## Performance: from the table to the type checker

On the frontend, that meant DataTable 2.0, Design System 2.0, and a steady run of startup and rendering work.

When the slow part was a dependency, I went upstream. My type-checking work for ts-pattern shipped in 5.9.1, and I have proposed performance changes to TypeScript and Prisma.

## Discover: from a notice to the right customer

Before the platform work, I owned product and technical strategy for Discover, GovDash's opportunity intelligence product. I built the ingestion pipeline, the ranking models, and the evaluation framework that told us whether a change made recommendations better.

I was also lead engineer and product owner for Capture, taking it from a side feature to a core part of the product.

## How I lead

I set technical direction and AI strategy, and I still write and review code. Architecture decisions stay grounded in the codebase, and the roadmap gets shaped alongside marketing, sales, and customer success.
