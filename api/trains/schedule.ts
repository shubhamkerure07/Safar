import type { VercelRequest, VercelResponse } from '@vercel/node';
import { dispatchRailwayApi } from '../../server/apiRouter.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await dispatchRailwayApi(req, res);
}
