/** Replace `{name}` placeholders: `fill("Save {amount}", { amount: "2 DT" })`. */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
