import type { IncomingMessage, ServerResponse } from 'node:http';

export type VercelLikeRequest = IncomingMessage & {
  method?: string;
  body?: unknown;
};

export type VercelLikeResponse = ServerResponse & {
  status?: (code: number) => VercelLikeResponse;
  json?: (payload: unknown) => void;
};

export async function readJsonBody(req: VercelLikeRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function sendJson(res: VercelLikeResponse, status: number, payload: unknown) {
  if (typeof res.status === 'function') {
    const nextRes = res.status(status);
    if (nextRes && typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  if (typeof res.json === 'function') {
    res.statusCode = status;
    res.json(payload);
    return;
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}
