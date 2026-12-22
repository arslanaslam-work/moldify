// Public footer contact request endpoint (no login needed).
import { ContactRequest } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { normalizeEmail } from '../validators/contact.validator.js';

const DUPLICATE_MESSAGE = 'We already have a contact request for this email.';

// POST /api/contact — save a contact request email in MongoDB
export const createContactRequest = async (req, res) => {
  const email = normalizeEmail(req.body.email);

  const existing = await ContactRequest.findOne({ email }).select('_id');
  if (existing) {
    throw new ApiError(409, DUPLICATE_MESSAGE);
  }

  let contact;
  try {
    contact = await ContactRequest.create({
      email,
      status: 'new',
      source: 'footer',
      submittedAt: new Date(),
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, DUPLICATE_MESSAGE);
    }
    throw err;
  }

  res.status(201).json({
    success: true,
    message: 'Thanks! Your contact request has been saved.',
    contact: {
      email: contact.email,
      status: contact.status,
      submittedAt: contact.submittedAt,
    },
  });
};
