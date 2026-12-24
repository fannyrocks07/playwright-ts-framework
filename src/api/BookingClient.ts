import { BaseApiClient } from './BaseApiClient';

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

export class BookingClient extends BaseApiClient {
  async create(booking: Booking): Promise<CreatedBooking> {
    const response = await this.request.post('/booking', { data: booking });
    return this.json<CreatedBooking>(response);
  }

  async get(bookingId: number): Promise<Booking> {
    const response = await this.request.get(`/booking/${bookingId}`);
    return this.json<Booking>(response);
  }

  async update(bookingId: number, booking: Booking, token: string): Promise<Booking> {
    const response = await this.request.put(`/booking/${bookingId}`, {
      data: booking,
      headers: this.authHeaders(token), // 👈 aquí
    });
    return this.json<Booking>(response);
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
