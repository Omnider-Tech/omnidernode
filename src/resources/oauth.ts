import { createHash, randomBytes } from "node:crypto";
import { OmniderError, type JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type CreateAuthorizationUrlParams = {
  clientId: string;
  redirectUri: string;
  scope?: string | ReadonlyArray<string>;
  state?: string;
  codeVerifier?: string;
};

export type AuthorizationUrlResult = {
  url: string;
  state: string;
  codeVerifier: string;
  codeChallenge: string;
};

export type ExchangeCodeParams = {
  code: string;
  redirectUri: string;
  clientId: string;
  codeVerifier: string;
};

export type RefreshParams = {
  refreshToken: string;
  clientId: string;
};

const VERIFIER_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

function randomUrlSafe(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += VERIFIER_ALPHABET[bytes[i]! % VERIFIER_ALPHABET.length]!;
  }
  return out;
}

function base64Url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function codeChallengeS256(verifier: string): string {
  return base64Url(createHash("sha256").update(verifier, "ascii").digest());
}

function assertValidCodeVerifier(verifier: string): void {
  if (
    verifier.length < 43 ||
    verifier.length > 128 ||
    !/^[A-Za-z0-9\-._~]+$/.test(verifier)
  ) {
    throw new OmniderError(
      "code_verifier must be 43–128 characters from [A-Za-z0-9-._~].",
    );
  }
}

function normalizeScope(scope: string | ReadonlyArray<string>): string {
  if (Array.isArray(scope)) {
    return scope.map(String).map((s) => s.trim()).filter(Boolean).join(" ");
  }
  return String(scope).trim();
}

/**
 * OAuth 2.1 Authorization Code + PKCE (S256).
 * @see omniderrest/routes/oauthRoutes.js
 */
export class OAuth {
  constructor(private readonly http: HttpClient) {}

  /** Build GET /oauth/authorize URL + PKCE material. */
  createAuthorizationUrl(
    params: CreateAuthorizationUrlParams,
  ): AuthorizationUrlResult {
    const clientId = params.clientId?.trim() ?? "";
    const redirectUri = params.redirectUri?.trim() ?? "";
    if (!clientId) throw new OmniderError("client_id is required.");
    if (!redirectUri) throw new OmniderError("redirect_uri is required.");

    const state = params.state?.trim() || randomUrlSafe(32);
    const codeVerifier = params.codeVerifier?.trim() || randomUrlSafe(64);
    assertValidCodeVerifier(codeVerifier);
    const codeChallenge = codeChallengeS256(codeVerifier);

    const url = new URL("/oauth/authorize", `${this.http.baseUri}/`);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    if (params.scope !== undefined && params.scope !== "") {
      url.searchParams.set("scope", normalizeScope(params.scope));
    }

    return {
      url: url.toString(),
      state,
      codeVerifier,
      codeChallenge,
    };
  }

  /** POST /oauth/token (authorization_code). */
  exchangeCode(params: ExchangeCodeParams): Promise<JsonObject> {
    const code = params.code?.trim() ?? "";
    const redirectUri = params.redirectUri?.trim() ?? "";
    const clientId = params.clientId?.trim() ?? "";
    const codeVerifier = params.codeVerifier ?? "";
    if (!code || !redirectUri || !clientId || !codeVerifier) {
      throw new OmniderError(
        "code, redirect_uri, client_id, and code_verifier are required.",
      );
    }
    return this.http.postPublic("/oauth/token", {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: codeVerifier,
    });
  }

  /** POST /oauth/token (refresh_token). */
  refresh(params: RefreshParams): Promise<JsonObject> {
    const refreshToken = params.refreshToken?.trim() ?? "";
    const clientId = params.clientId?.trim() ?? "";
    if (!refreshToken || !clientId) {
      throw new OmniderError("refresh_token and client_id are required.");
    }
    return this.http.postPublic("/oauth/token", {
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId,
    });
  }
}
