import type { APIRoute } from "astro";
import { checkPassword, sessionCookie, clearSessionCookie } from "../../../lib/auth";

export const prerender = false;

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

export const POST: APIRoute = async ({ request }) => {
  try {
    const { password } = await request.json();
    if (!checkPassword(password)) {
      // Pequeña pausa para frenar intentos por fuerza bruta
      await new Promise((r) => setTimeout(r, 600));
      return json({ error: "Contraseña incorrecta." }, 401);
    }
    return json({ ok: true }, 200, { "Set-Cookie": await sessionCookie(request) });
  } catch {
    return json({ error: "Solicitud inválida." }, 400);
  }
};

export const DELETE: APIRoute = async () => {
  return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
};
