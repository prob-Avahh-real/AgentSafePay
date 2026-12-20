export const AGENT = '0x' + 'a'.repeat(40);
export const OWNER = '0x' + 'b'.repeat(40);
export const RECIPIENT = '0x' + 'c'.repeat(40);
export const OTHER_RECIPIENT = '0x' + 'd'.repeat(40);

export function uniqueAddress(nibble: string): string {
  return '0x' + nibble.repeat(40);
}
