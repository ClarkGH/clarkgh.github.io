// The status line under the live date picker (src/components/DatePickerDemo.astro).
// Takes what FormData returned for the picker's name.
export function submittedMessage(value: FormDataEntryValue | null): string {
  if (typeof value !== 'string' || value === '') return 'No date was sent.';
  return `Sent: ${value}`;
}
