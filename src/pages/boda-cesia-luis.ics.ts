import type { APIRoute } from "astro";
import { icsContent } from "../lib/event";

// Archivo .ics estático: en iPhone/Mac abre directamente "Añadir a Calendario".
export const prerender = true;

export const GET: APIRoute = () =>
  new Response(icsContent(), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
