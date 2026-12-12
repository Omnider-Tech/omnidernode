export {
  OmniderClient,
  DEFAULT_BASE_URI,
  type OmniderClientOptions,
} from "./client.js";
export { default } from "./client.js";

export {
  OmniderError,
  OmniderApiError,
  type JsonObject,
  type JsonValue,
} from "./errors.js";

export {
  HttpClient,
  type HttpClientOptions,
  type HttpMethod,
  type HttpRequestOptions,
  type QueryParams,
  type QueryValue,
} from "./http/http-client.js";

export {
  Contacts,
  type ContactListParams,
  type ContactFindParams,
} from "./resources/contacts.js";

export {
  OAuth,
  type CreateAuthorizationUrlParams,
  type AuthorizationUrlResult,
  type ExchangeCodeParams,
  type RefreshParams,
} from "./resources/oauth.js";
