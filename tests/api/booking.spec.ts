import { test, expect } from '@fixtures';
import { isTokenResponse } from '@api/AuthClient';
import type { Booking } from '@api/BookingClient';

const newBooking: Booking = {
  firstname: 'Fanny',
  lastname: 'Rocks',
  totalprice: 150,
  depositpaid: true,
  bookingdates: {
    checkin: '2027-01-10',
    checkout: '2027-01-15',
  },
  additionalneeds: 'Breakfast',
};

test.describe('Booking API', { tag: '@api' }, () => {
  test('full lifecycle: create, read, update and delete', async ({ authClient, bookingClient, env }) => {
    const auth = await authClient.createToken({
      username: env.api.username,
      password: env.api.password,
    });

    if (!isTokenResponse(auth)) throw new Error(`No token: ${auth.reason}`);

    const created = await bookingClient.create(newBooking);
    expect(created.booking).toEqual(newBooking);

    expect(await bookingClient.get(created.bookingid)).toEqual(newBooking);

    const updatedBooking: Booking = {
      ...newBooking,
      totalprice: 200,
    };

    const updated = await bookingClient.update(created.bookingid, updatedBooking, auth.token);

    expect(updated).toEqual(updatedBooking);

    expect(await bookingClient.get(created.bookingid)).toEqual(updatedBooking);

    await bookingClient.delete(created.bookingid, auth.token);

    expect(await bookingClient.getStatus(created.bookingid)).toBe(404);
  });
});
