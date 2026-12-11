import { data } from "react-router";
import { api, ApiError, privateHeaders, requireSameOrigin, sessionRedirect } from "./api.server";

export async function authenticate(request: Request, mode: "login" | "register") {
  requireSameOrigin(request);
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().slice(0, 254);
  const password = String(form.get("password") ?? "");

  try {
    const { token } = await api<{ token: string }>(`/api/auth/${mode}`, {
      method: "POST",
      body: { email, password },
    });
    return sessionRedirect(request, token);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const messages: Record<number, string> = {
      400: mode === "register"
        ? "Masukkan email yang valid dan kata sandi 8–128 karakter."
        : "Email atau kata sandi salah.",
      401: "Email atau kata sandi salah.",
      409: "Email ini sudah terdaftar. Silakan masuk.",
    };
    return data({ email, error: messages[error.status] ?? error.message }, {
      status: error.status,
      headers: privateHeaders,
    });
  }
}
