// Request body hygiene for every route:
//  - JSON bodies must be objects (not arrays or plain values)
//  - keys starting with "$" or containing "." are removed at every depth, so a
//    value like { "$gt": "" } can never reach a MongoDB query as an operator
import ApiError from '../utils/ApiError.js';

const MAX_DEPTH = 8;

function clean(value, depth = 0) {
  if (depth > MAX_DEPTH) throw new ApiError(400, 'Request is nested too deeply');
  if (Array.isArray(value)) return value.map((v) => clean(v, depth + 1));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = clean(v, depth + 1);
    }
    return out;
  }
  return value;
}

export const sanitizeBody = (req, _res, next) => {
  if (req.body === undefined || req.body === null) {
    req.body = {};
    return next();
  }
  if (typeof req.body !== 'object' || Array.isArray(req.body)) throw new ApiError(400, 'Request body must be a JSON object');
  req.body = clean(req.body);
  next();
};
