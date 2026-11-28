import type { APIRoute } from 'astro';
import { isDemo } from '../lib/env.ts';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\n${isDemo ? 'Disallow' : 'Allow'}: /\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
