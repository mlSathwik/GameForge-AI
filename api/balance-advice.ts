import { handleBalanceAdvice } from '../lib/geminiHandlers.ts';
import { readJsonBody, sendJson, type VercelLikeRequest, type VercelLikeResponse } from './_utils.ts';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed', fallbackAvailable: true });
    return;
  }
  const body = await readJsonBody(req);
  const result = await handleBalanceAdvice(body);
  sendJson(res, result.status, result.body);
}
