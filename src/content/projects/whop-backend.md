---
title: "Whop Marketplace"
role: "Backend Software Engineer @ Whop"
period: "2022 – 2023"
summary: "Built and scaled the backend behind a marketplace of 1M+ monthly active users, handling 7k requests/min and cutting core query latency by 70%."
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

## Database: cutting the ceiling from 30s to 7.5s

I took on critical PostgreSQL maintenance and query tuning across the hottest paths. Average response time dropped 70% across 10 key transactions, giving the team the headroom to slash the sitewide timeout from 30 seconds to 7.5.

## Backend: one engine, two surfaces

I built and scaled the Ruby on Rails services, Sidekiq workers, and internal GraphQL APIs powering both Whop's consumer marketplace and its merchant dashboard—averaging 7k requests per minute as the platform scaled past 1M monthly active users.

I also owned the Discord, Telegram, and TradingView integrations, moving millions of dollars in transactions and managing access for over 300k paying customers.

## Public API: under 30 ms at peak

I owned the design, implementation, and latency budget of Whop's public REST API, keeping average responses under 30 ms at 1k requests per minute with spikes up to 5k.
