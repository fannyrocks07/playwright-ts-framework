import { BaseApiClient } from './BaseApiClient';

export interface AuthRequest {
  username: string;
  password: string;
}

/** Restful-Booker returns 200 for both cases: either a token or a reason. */
export type AuthResponse = { token: string } | { reason: string };

export class AuthClient extends BaseApiClient {
  async createToken(credentials: AuthRequest): Promise<AuthResponse> {
    const response = await this.request.post('/auth', { data: credentials });
    return this.json<AuthResponse>(response);
  }
}

export function isTokenResponse(body: AuthResponse): body is { token: string } {
  return 'token' in body;
}
