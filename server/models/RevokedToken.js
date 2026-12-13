import mongoose from 'mongoose';

// Tokens that were signed out before they expired. Each token carries a unique id (jti); signing out
// stores that id here, and the auth check refuses it. MongoDB deletes each entry automatically once the
// token would have expired anyway (TTL index), so the collection stays small.
const revokedTokenSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});

revokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('RevokedToken', revokedTokenSchema);
