// Autenticación del panel admin con una cookie de sesión firmada (HMAC).
// Se escribe la contraseña una sola vez en el formulario de login; después
// el navegador envía la cookie automáticamente en cada petición.

export const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 7;

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || import.meta.env.ADMIN_PASSWORD || "";
}

function getSecret(): string {
  return process.env.SESSION_SECRET || import.meta.env.SESSION_SECRET || getAdminPassword();
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function checkPassword(password: unknown): boolean {
  const adminPw = getAdminPassword();
  return !!adminPw && typeof password === "string" && safeEqual(password, adminPw);
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("Cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export async function verifyAdmin(request: Request): Promise<boolean> {
  if (!getAdminPassword()) return false;

  // 1) Cookie de sesión (panel admin)
  const token = readCookie(request, SESSION_COOKIE);
  if (token) {
    const [exp, sig] = token.split(".");
    if (exp && sig && Number(exp) > Date.now() && safeEqual(sig, await sign(exp))) {
      return true;
    }
  }

  // 2) Basic Auth (útil para scripts / curl)
  const authHeader = request.headers.get("Authorization");
  if (authHeader?.startsWith("Basic ")) {
    try {
      const [, password] = atob(authHeader.slice(6)).split(":");
      return checkPassword(password);
    } catch {
      return false;
    }
  }
  return false;
}

export async function sessionCookie(request: Request): Promise<string> {
  const exp = String(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const token = `${exp}.${await sign(exp)}`;
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function unauthorizedResponse(): Response {
  // Sin cabecera WWW-Authenticate: así el navegador no abre su propio
  // cuadro de contraseña además del formulario de login.
  return new Response(JSON.stringify({ error: "No autorizado" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
