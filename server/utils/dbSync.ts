export function stripMetaFields(data: Record<string, any> | null | undefined): Record<string, any> {
  const { _id, id, __v, ...rest } = data || {};
  return rest;
}

export function toPlainObject<T = any>(doc: any): T {
  if (!doc) return doc;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (plain._id !== undefined) {
    plain._id = String(plain._id);
  }
  return plain as T;
}

export function matchesRecordId(record: any, id: string): boolean {
  if (!record) return false;
  return String(record._id ?? '') === String(id) || String(record.id ?? '') === String(id);
}
