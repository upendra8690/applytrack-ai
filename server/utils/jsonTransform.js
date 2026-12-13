// Used by every model's toJSON option, so API responses look the same everywhere:
// "id" instead of "_id", no internal "__v" version key, and never a password hash.
export function toClientJson(_doc, ret) {
  ret.id = String(ret._id);
  delete ret._id;
  delete ret.__v;
  delete ret.password;
  delete ret.tokenVersion;
  return ret;
}
