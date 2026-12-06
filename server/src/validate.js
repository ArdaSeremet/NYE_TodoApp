export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Field rules: { label, required, type: 'int' | 'string', maxLength, pattern, patternMessage, oneOf }
 */
export function validate(body, fields) {
  const result = {};
  for (const [key, rule] of Object.entries(fields)) {
    let value = body?.[key];
    if (typeof value === 'string') value = value.trim();
    if (value === undefined || value === '') value = null;

    if (value === null) {
      if (rule.required) throw new HttpError(400, `${rule.label} is required`);
      result[key] = null;
      continue;
    }

    if (rule.type === 'int') {
      value = Number(value);
      if (!Number.isInteger(value)) throw new HttpError(400, `${rule.label} must be a whole number`);
    } else {
      if (typeof value !== 'string') throw new HttpError(400, `${rule.label} must be text`);
      if (value.length > (rule.maxLength ?? 1000)) {
        throw new HttpError(400, `${rule.label} must be at most ${rule.maxLength ?? 1000} characters`);
      }
      if (rule.pattern && !rule.pattern.test(value)) {
        throw new HttpError(400, rule.patternMessage ?? `${rule.label} is invalid`);
      }
      if (rule.oneOf && !rule.oneOf.includes(value)) {
        throw new HttpError(400, `${rule.label} must be one of: ${rule.oneOf.join(', ')}`);
      }
    }
    result[key] = value;
  }
  return result;
}

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid id');
  return id;
}
