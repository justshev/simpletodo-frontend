import { createCookie, redirect } from "react-router";

const session = createCookie("simpletodo_session", {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: 3600,
});

export const privateHeaders = { "Cache-Control": "no-store" };

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, options: {
  method?: string;
  body?: object;
  token?: string;
} = {}): Promise<T> {
  const headers = new Headers();
  if (options.body) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);

  let response: Response;
  try {
    response = await fetch(new URL(path, process.env.API_ORIGIN ?? "http://127.0.0.1:4000"), {
      method: options.method,
      headers,
      body: options.body && JSON.stringify(options.body),
      signal: AbortSignal.timeout(5000),
      redirect: "error",
    });
  } catch {
    throw new ApiError(503, "Server belum bisa dihubungi. Coba lagi sebentar.");
  }

  if (!response.ok) {
    if (response.status === 429) throw new ApiError(429, "Terlalu banyak percobaan. Coba lagi nanti.");
    throw new ApiError(response.status, "Permintaan gagal. Coba lagi.");
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function readToken(request: Request): Promise<string | null> {
  const token: unknown = await session.parse(request.headers.get("Cookie"));
  return typeof token === "string" && token ? token : null;
}

export async function sessionRedirect(request: Request, token: string | null) {
  const secure = process.env.COOKIE_SECURE === "true" || new URL(request.url).protocol === "https:";
  return redirect(token ? "/todos" : "/login", {
    status: 303,
    headers: {
      ...privateHeaders,
      "Set-Cookie": await session.serialize(token ?? "", { secure, maxAge: token ? 3600 : 0 }),
    },
  });
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  const expectedOrigin = process.env.APP_ORIGIN || new URL(request.url).origin;
  if ((origin && origin !== expectedOrigin) || (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none")) {
    throw new Response("Permintaan ditolak.", { status: 403, headers: privateHeaders });
  }
}
