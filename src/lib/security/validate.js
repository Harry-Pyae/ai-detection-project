export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return { valid: false, errors };
  }
  return { valid: true, data: result.data };
}
