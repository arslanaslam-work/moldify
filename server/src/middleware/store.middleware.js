// Loads the logged-in owner's store into req.store (use after `protect`).
import { Store } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export const loadMyStore = async (req, _res, next) => {
  const store = await Store.findOne({ owner: req.user._id }).select('+designHistory');
  if (!store) throw new ApiError(404, 'Create your store first');
  req.store = store;
  next();
};
