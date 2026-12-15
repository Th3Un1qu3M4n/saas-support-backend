# SaaS Support Backend — multi-tenant NestJS API

Backend for a multi-tenant SaaS product where each customer organisation connects its own [Vapi](https://vapi.ai) (voice AI) account. The focus is on what matters when you hold other companies' credentials: tenant isolation, role-based access and keeping third-party secrets safe.

## Highlights

- **Authentication on every route by default.** A global guard verifies Clerk session tokens through a custom Passport strategy. A route is only open if it is explicitly marked `@Public()`.
- **Tenant and role resolved on the server.** The user's organisation and role are looked up from Clerk after the token is verified, never taken from the request body.
- **Role-based access.** Only organisation admins (`org:admin`) can connect or replace the organisation's Vapi API key.
- **Secrets encrypted at rest.** API keys are encrypted with AES-256-GCM in Mongoose hooks before they reach MongoDB. The decrypted key is never returned by the API, only its last four characters.
- **Logs that don't leak.** Structured Pino logging keeps the method, URL and status code and drops headers and bodies, so tokens and keys never end up in log files.
- **Documented API.** Swagger UI is served at `/api`.

## Tech stack

NestJS 11 · TypeScript · MongoDB (Mongoose) · Clerk · Passport · Pino · Swagger

## API

| Method | Path            | Who               | What it does                                           |
| ------ | --------------- | ----------------- | ------------------------------------------------------ |
| POST   | `/vapi/connect` | Org admin         | Saves (encrypted) or replaces the org's Vapi API key   |
| GET    | `/vapi`         | Any org member    | Shows the connected account and the key's last 4 chars |
| GET    | `/users/me`     | Signed-in user    | Returns the current user                               |

All routes expect `Authorization: Bearer <Clerk session token>`.

## Run locally

```bash
npm install
```

Create a `.env` file:

```env
MONGO_DB_URI=mongodb://localhost:27017/saas-support
CLERK_SECRET_KEY=sk_test_...
CLERK_PUBLISHABLE_KEY=pk_test_...
VAPI_SECRET=<a long random string used to derive the encryption key>
```

Then start the server:

```bash
npm run start:dev
```

The API runs on http://localhost:3000 and the docs on http://localhost:3000/api.

## Next steps

- Use a random salt per record for key derivation instead of a fixed one
- Restrict CORS to the frontend's origin
- Handle Vapi webhooks for call events
