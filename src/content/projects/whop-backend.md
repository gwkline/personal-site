---
title: "Whop Marketplace"
role: "Backend Software Engineer @ Whop"
period: "2022 – 2023"
summary: "Developed and scaled backend services handling 7k requests/min for a marketplace supporting over 1M monthly active users."
tech:
  - Ruby on Rails
  - PostgreSQL
  - GraphQL
  - Redis
  - Sidekiq
metrics:
  - "70% | lower response time on 10 key transactions"
  - "7k | requests per minute, on average"
  - "1M+ | monthly active users"
  - "< 30 ms | average public API response"
  - "300k | paying customers with managed access"
type: work
highlighted: true
---

## Database: room to lower the timeout

I handled critical PostgreSQL maintenance and performance work. Average response time fell 70% across 10 key transactions, which let the team cut the sitewide timeout threshold from 30 seconds to 7.5.

## Backend: one set of services, two products

I built and scaled the Ruby on Rails services, background workers, and internal GraphQL APIs behind Whop's consumer marketplace and its business dashboard. They received 7k requests per minute on average and eventually supported over 1M monthly active users.

I also built and maintained the Discord, Telegram, and TradingView integrations, processing millions of dollars in marketplace transactions and managing access for over 300k paying customers.

## Public API: under 30 ms

I owned the design, development, and performance of Whop's public REST API. It averaged under 30 ms per response at 1k requests per minute, with peaks of 5k.
