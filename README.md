# @omnider/node

Official Node.js / TypeScript SDK for the Omnider REST API.

## Requirements

- Node.js **20+**
- npm 9+ / pnpm / yarn

## Install

```bash
npm install @omnider/node
```

## Quick start

```ts
import { OmniderClient } from "@omnider/node";

const omnider = new OmniderClient(process.env.OMNIDER_API_KEY ?? "od_...");

// GET /contacts
const list = await omnider.contacts.list({ page: 1, search: "Ayşe" });

// GET /contacts/find
const found = await omnider.contacts.find({ phone: "905551112233" });

// POST /contacts
const created = await omnider.contacts.create({
  channel_id: "...",
  phone: "905551112233",
  name: "Ayşe Yılmaz",
});

// PUT /contacts/:id
await omnider.contacts.update(created.data.id as string, { lead_status: "interested" });

// PUT /contacts/update
await omnider.contacts.upsert({
  filter: { phone: "905551112233", channel_id: "..." },
  payload: { name: "Ayşe Yılmaz" },
});
```

Auth: `Authorization: Bearer <token>` and `X-API-Token` (same value).  
Base URI default: `https://rest.omnider.com`.

Responses are JSON objects (`Record` / plain objects), matching the REST envelope (`success`, `data`, `meta`, …).

## Contacts API surface

| Method | HTTP |
|--------|------|
| `contacts.list` | `GET /contacts` |
| `contacts.find` | `GET /contacts/find` |
| `contacts.retrieve` | `GET /contacts/:id` |
| `contacts.create` | `POST /contacts` |
| `contacts.capture` | `POST /contacts/capture` |
| `contacts.update` | `PUT /contacts/:id` |
| `contacts.upsert` | `PUT /contacts/update` |

## Develop

```bash
npm install
npm test
```

## Package

| Field | Value |
|-------|-------|
| npm | `@omnider/node` |
| License | MIT |

## OAuth (Authorization Code + PKCE)

```text
createAuthorizationUrl / create_authorization_url  → GET /oauth/authorize (URL + PKCE)
exchangeCode / exchange_code                       → POST /oauth/token (authorization_code)
refresh                                            → POST /oauth/token (refresh_token)
```

Empty API key is allowed to bootstrap OAuth. Store `code_verifier` and `state` until the callback; then call `exchangeCode`.

## Catalog resources (GET)

| Method | HTTP |
|--------|------|
| `labels.list` | `GET /labels` |
| `departments.list` | `GET /departments` |
| `agents.list` | `GET /agents` |
| `templates.list` / `retrieve` | `GET /templates`, `GET /templates/:id` |
| `whatsappTemplates.list` / `retrieve` | `GET /whatsapp-templates`, `GET /whatsapp-templates/:id` |


`campaigns.list` → `GET /campaigns` (`page`, `search`, `channel_id`, `status`, `is_active`).

`channels.list` / `connection` → `GET /channels`, `GET /channels/:id/connection`.

`appointments.availability` / `create` / `retrieve` / `cancel` → `GET /appointments/availability`, `POST /appointments`, `GET /appointments/:id`, `PATCH /appointments/:id`.

`calls.list` / `retrieve` / `dial` → `GET /calls`, `GET /calls/:id`, `POST /calls/dial`.

`messages.status` → `GET /messages/:id/status`.

`emails.list` / `find` / `messages` / `send` / `reply` / `status` → `GET /emails`, `GET /emails/find`, `GET /emails/:id/messages`, `POST /emails/send`, `POST /emails/:conversationId/reply`, `GET /emails/:id/status`.

`conversations.list` / `find` / `messages` / `send` / `assign` / `close` / `reopen` / `addLabel` / `removeLabel` → `GET /conversations`, `GET /conversations/find`, `GET /conversations/:id/messages`, `POST /conversations/send`, `PATCH /conversations/:id/assign`, `PATCH /conversations/:id/close`, `PATCH /conversations/:id/reopen`, `PUT /conversations/:id/labels/:labelId`, `DELETE /conversations/:id/labels/:labelId`.
