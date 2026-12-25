import { test, expect } from '@playwright/test';
import { bookingSchema } from '@api/schemas';

const valid = {
  firstname: 'Fanny',
  lastname: 'Rocks',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
};

test.describe('booking schema', { tag: '@unit' }, () => {
  test('accepts a valid booking', () => {
    expect(bookingSchema.safeParse(valid).success).toBe(true);
  });

  test('rejects a price sent as text', () => {
    expect(bookingSchema.safeParse({ ...valid, totalprice: '150' }).success).toBe(false);
  });

  test('rejects an invalid date', () => {
    const bookingdates = { ...valid.bookingdates, checkin: 'tomorrow' };
    expect(bookingSchema.safeParse({ ...valid, bookingdates }).success).toBe(false);
  });

  test('rejects unknown fields', () => {
    expect(bookingSchema.safeParse({ ...valid, hacked: true }).success).toBe(false);
  });
});
