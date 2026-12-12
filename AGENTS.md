# Agent notes — omnidernode

## Amaç

npm paketi **`@omnider/node`**: Node.js 20+ / TypeScript için Omnider REST client. Server-side ve tooling entegrasyonları.

## Bağımsızlık

- Diğer Omnider SDK paketlerine bağımlılık yok (`@omnider/react-native` vb. require etme).
- Ortak API yüzeyi dokümantasyondan hizalanır; kod paylaşılmaz.

## Kimlik

| | |
|--|--|
| npm | `@omnider/node` |
| Runtime | Node **>=20** |
| Dil | TypeScript (strict) |
| Base URI | `https://rest.omnider.com` |

## Superpowers

Orta/büyük işlerde brainstorm → plan → TDD. Küçük fix’te atlanabilir.

## Kaynak gerçek

- `omniderweb2` API reference
- `omniderrest/routes/`

## Hedef klasör yapısı

```
omnidernode/
  src/
    index.ts                   # public exports
    client.ts                  # OmniderClient
    http/http-client.ts
    errors.ts
    resources/
      contacts.ts
      conversations.ts
      emails.ts
      …
  dist/                        # build çıktısı (gitignore veya publish files)
  tests/ veya *.test.ts
  package.json
  tsconfig.json
  README.md
  AGENTS.md
```

## Responses (v1)

- JSON parse → **`unknown` / `Record<string, unknown>`** veya endpoint’e özel **hafif interface** (alan tipi, davranış yok).
- Ağır DTO / class hierarchy yok.
- Hatalar: typed Error (`OmniderApiError` + status + body).

```ts
const res = await omnider.contacts.list({ page: 1 });
// res: Record<string, unknown> veya ContactsListResponse interface
```

## Resource sırası

Http/Auth/Errors → Contacts → Conversations (+ send) → Emails → kalanlar.

## Kurallar

- ESM (`"type": "module"`), `npm run build` (`tsc`) yeşil kalsın.
- `fetch` veya undici; ekstra HTTP lib şart değil (tercih: native fetch).
- Secrets commit etme.

## Commit

Kullanıcı istemeden commit/push yok.

## Integration tests

- Secrets: gitignored `.env` (see `.env.example`). Never commit tokens.
- Vars: `OMNIDER_BASE_URI`, `OMNIDER_API_TOKEN`, `OMNIDER_REFRESH_TOKEN`.
- Live tests skip when those vars are unset.
