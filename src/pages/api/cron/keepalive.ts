import type { APIRoute } from "astro";
import { keepAlive } from "../../../lib/db";

export const prerender = false;

// Lo ejecuta Vercel Cron una vez al día (ver "crons" en vercel.json) para que
// Upstash no borre la base de datos por inactividad (14 días).
// Si existe la variable CRON_SECRET, Vercel la envía como "Bearer <secreto>".
export const GET: APIRoute = async ({ request }) => {
  const secret = process.env.CRON_SECRET || import.meta.env.CRON_SECRET;
  if (secret && request.headers.get("Authorization") !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const result = await keepAlive();
    return new Response(JSON.stringify({ ok: true, ...result }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
