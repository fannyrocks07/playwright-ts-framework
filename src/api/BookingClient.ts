import { BaseApiClient } from './BaseApiClient';
import { bookingSchema, createdBookingSchema, type Booking, type CreatedBooking } from './schemas';

export class BookingClient extends BaseApiClient {
  async create(booking: Booking): Promise<CreatedBooking> {
    const response = await this.request.post('/booking', { data: booking });
    return createdBookingSchema.parse(await this.json(response));
  }

  async get(bookingId: number): Promise<Booking> {
    const response = await this.request.get(`/booking/${bookingId}`);
    return bookingSchema.parse(await this.json(response));
  }

  async update(bookingId: number, booking: Booking, token: string): Promise<Booking> {
    const response = await this.request.put(`/booking/${bookingId}`, {
      data: booking,
      headers: this.authHeaders(token), // 👈 aquí
    });
    return bookingSchema.parse(await this.json(response));
  }

  async delete(bookingId: number, token: string): Promise<void> {
    const response = await this.request.delete(`/booking/${bookingId}`, {
      headers: this.authHeaders(token), // 👈 y aquí
    });

    // Restful-Booker answers 201 (not 200/204) on a successful delete.
    await this.expectStatus(response, 201);
  }

  private authHeaders(token: string) {
    return { Cookie: `token=${token}` };
  }

  async getStatus(bookingId: number): Promise<number> {
    const response = await this.request.get(`/booking/${bookingId}`);
    return response.status();
  }
}
