import type { APIRoute } from "astro";
import { getSettings, saveSettings } from "../../../lib/db";
import { verifyAdmin, unauthorizedResponse } from "../../../lib/auth";
import { isValidDate } from "../../../lib/deadline";

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const GET: APIRoute = async ({ request }) => {
  if (!(await verifyAdmin(request))) return unauthorizedResponse();
  return json(await getSettings());
};

export const PUT: APIRoute = async ({ request }) => {
  if (!(await verifyAdmin(request))) return unauthorizedResponse();
  try {
    const { fechaLimite } = await request.json();
    if (fechaLimite !== null && fechaLimite !== "" && !isValidDate(fechaLimite)) {
      return json({ error: "Fecha inválida." }, 400);
    }
    const settings = { fechaLimite: fechaLimite || null };
    await saveSettings(settings);
    return json(settings);
  } catch {
    return json({ error: "Error al guardar la configuración." }, 500);
  }
};
