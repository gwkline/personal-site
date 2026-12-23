---
title: "Artestian"
role: "Creator & Developer"
period: "2025"
summary: "A Go CLI that writes test boilerplate from your own examples and types, so you spend time on assertions instead of scaffolding."
tech:
  - Go
type: oss
highlighted: false
links:
  github: "https://github.com/gwkline/artestian"
---

## Why: skip the scaffolding, keep the thinking

The worst part of writing a test is the first thirty lines of setup. Artestian generates the file structure and fixtures so you can focus on what the test actually needs to prove—it clears the boilerplate, not the judgment.

## How: your examples, your types

A per-project JSON config points Artestian at reference tests and local context—types, utilities, constants. It sends that slice to OpenAI or Anthropic and emits idiomatic test files for TypeScript and Go suites.
