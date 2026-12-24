---
title: "GovDash Engineering"
role: "Head of Engineering @ GovDash"
period: "May 2024 – Present"
summary: "I lead engineering at GovDash and still write a lot of the code. Lately that means the harness our agents run in, the public API, the delivery pipeline, and performance."
tech:
  - TypeScript
  - Effect
  - Temporal
  - PostgreSQL
  - React
type: work
highlighted: true
---

## Harness: where every agent runs

GovDash's product is now built around agents, and I built the harness underneath them: the runtime that calls models and tools, the durable workflows on Temporal that carry a run from start to finish, and the persistent sandboxes agents work in.

A run can be long, and any step in it can fail. Temporal keeps a history of every step, so a failed one retries by itself and the finished work is never done twice.

## Public API: the product without the UI

I designed and shipped GovDash's public API, then a public MCP server with OAuth on top of it, so a customer's own agents and tools can work with GovDash directly. I also built the credit-based billing ledger behind usage pricing.

## Delivery: one repo, one fast pipeline

I consolidated our code into one repository and moved linting from ESLint and Biome to oxlint. The pipeline also looks after itself now: automated workflows pick up flaky tests and production alerts and triage them before a person has to.

## Performance: measure it, then delete it

Most of this is unglamorous. I made the proposal editor start faster, rebuilt the product's data table, and made a cancelled request stop work all the way down the stack.

When the slow part was in a dependency, I fixed it there. My type-checking work on ts-pattern shipped in its 5.9.1 release, and I have an open pull request against the TypeScript compiler.

## Discover: source to customer in minutes

Before the platform work, I owned product and technical strategy for Discover, GovDash's government opportunity intelligence product, and engineered the pipeline that takes a newly posted solicitation to the customers it fits.

## Ranking: put the right ones first

I built the evaluation framework, relevance metrics, and ranking models together, lifting recommendation nDCG by roughly 40%.

## Capture: from side feature to flagship

As lead engineer and product owner for Capture, I took an underused feature set and grew it into GovDash's largest product line.
