export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>
  run<T = Record<string, unknown>>(): Promise<{ success: boolean; meta?: Record<string, unknown>; results?: T[] }>
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>
  exec(query: string): Promise<unknown>
}

export interface R2HTTPMetadata {
  contentType?: string
  contentDisposition?: string
  cacheControl?: string
}

export interface R2ObjectBody {
  key: string
  size: number
  etag: string
  httpEtag: string
  httpMetadata?: R2HTTPMetadata
  body: ReadableStream
  arrayBuffer(): Promise<ArrayBuffer>
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | ReadableStream | string | Blob,
    options?: { httpMetadata?: R2HTTPMetadata; customMetadata?: Record<string, string> }
  ): Promise<unknown>
  delete(keys: string | string[]): Promise<void>
}

export interface PagesEnv {
  DB: D1Database
  MEDIA: R2Bucket
  TURNSTILE_SECRET_KEY?: string
  TURNSTILE_HOSTNAMES?: string
  CF_ACCESS_TEAM_DOMAIN?: string
  CF_ACCESS_AUD?: string
  EMAIL_WORKER_URL?: string
  EMAIL_WORKER_SECRET?: string
}

export interface AdminIdentity {
  email: string
  sub: string
  exp: number
}

export interface PagesContext<P = Record<string, string | string[]>> {
  request: Request
  env: PagesEnv
  params: P
  data: {
    admin?: AdminIdentity
  }
  next: () => Promise<Response>
}
