import { describe, expect, it } from 'vitest';
import { submittedMessage } from './datePickerDemo';

describe('submittedMessage', () => {
  it('shows the submitted date', () => {
    expect(submittedMessage('04/03/2023')).toBe('Sent: 04/03/2023');
  });

  it('says nothing was sent when the field is missing from the form', () => {
    expect(submittedMessage(null)).toBe('No date was sent.');
  });

  it('says nothing was sent for an empty value', () => {
    expect(submittedMessage('')).toBe('No date was sent.');
  });

  it('ignores a file in place of text', () => {
    expect(submittedMessage(new File(['x'], 'x.txt'))).toBe('No date was sent.');
  });
});
