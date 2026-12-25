---
name: go-wiring
description: "Go dependency wiring for server constructors and service initialization: dependency ordering, consumer interfaces, nil guards, optional dependencies, functional options, stores, clients, and handlers. Use for wire this up, dependency injection, server.go, Server.New, initialize the service, optional dependency, or constructor design. Do NOT use for general Go idioms or test mechanics. Triggers include add to server constructor, DatabaseManager, initialize the service, service wiring, and constructor pattern."
---

# Go Wiring Patterns

Patterns for wiring dependencies in Go server constructors (Server.New, DatabaseManager, etc).

→ See `go-dev` for general Go conventions.
→ See `go-testing` for wiring tests.

**MANDATORY — read `references/examples.md`** when writing or reviewing a constructor, optional dependency, or anti-pattern example.

> Do NOT load `references/examples.md` for rule lookups or decision questions — the table below is sufficient.

## Rules

- **No adapter closures** — if the interface doesn't match, fix the interface definition
- **Reuse initialized instances** — pass already-constructed stores/clients; never re-instantiate
- **Logger from context** — retrieve from `ctx` at call sites; never store in a struct field
- **Consumer interfaces are unexported** — interfaces live at the usage site, stay private
- **Interface naming** — name to reflect full capability (`GetterCreator`, not `Getter`)
- **Required deps have no nil guard** — nil checks on required deps mask construction-time bugs
- **Extract private helpers** — duplicate Create/Update code → private helper, not inline duplication

## Wiring Decision Table

| Situation | Rule | WHY |
|---|---|---|
| Dep is **required** | No nil guard — pass directly | Nil check defers a construction-time bug into a handler, far from the wiring call site |
| Dep is **optional** | Nil guard scoped to optional path; document zero-value behavior | The required rule must not be applied to optional deps |
| Dep **already constructed** earlier | Reuse the instance — never re-instantiate | Two instances → double resource allocation + subtle state divergence |
| Interface **doesn't match** | Fix the interface definition | Adapter closures hide the mismatch from the compiler and from refactoring tools |
| Dep is a **logger** | Retrieve from `ctx` at call sites — never store in struct | Struct logger captures construction-time context, losing per-request trace IDs |
| Constructor has **5+ deps** | Consider functional options or a `Config` struct | Long arg lists force API breakage when adding deps |

## NEVER

- **NEVER wrap a mismatched interface with an adapter closure** — adapter closures push the mismatch from compile time to runtime and bury coupling in the wiring layer, where refactoring tools (rename, interface extraction) won't find it; fix the interface definition instead
- **NEVER re-instantiate a dep that was already constructed earlier in the same constructor** — doubles resource allocation (connections, caches, goroutines) and creates subtle state divergence if the two instances are initialized differently
- **NEVER add a nil guard on a required dependency** — a nil check on a required dep silently converts a clear construction-time panic into a deferred nil-pointer panic deep inside a handler, far from the wiring call site where the bug actually lives
- **NEVER store a logger in a struct field** — a struct-stored logger captures the request context at construction time, losing per-request trace IDs, user IDs, and span context; retrieve the logger from `ctx` at every call site instead
- **NEVER define an interface at the provider (implementation) site** — provider-side interfaces force consumers to import the provider package; consumer-side unexported interfaces break that coupling and make the dependency graph acyclic
- **NEVER omit the wiring test** — mocking the top-level server interface makes constructor argument mismatches, missing registrations, and wrong instance reuse all pass silently; one test that constructs the real Server catches all of them at compile and runtime
