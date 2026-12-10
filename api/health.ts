import { getGeminiHealth, handleVerifyGemini } from '../lib/geminiHandlers.ts';
import { sendJson, type VercelLikeRequest, type VercelLikeResponse } from './_utils.ts';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const url = req.url || '';
  if (url.includes('verify=1') || url.includes('verify=true')) {
    const result = await handleVerifyGemini();
    sendJson(res, result.status, result.body);
    return;
  }
  const result = getGeminiHealth();
  sendJson(res, result.status, result.body);
}
