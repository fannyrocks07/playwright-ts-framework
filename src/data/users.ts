import { env } from '../../config/env';

/**
 * Test data for SauceDemo users.
 * The "happy path" user comes from the environment so it can change per env;
 * the special users are part of SauceDemo's public behavior.
 */
export const users = {
  standard: { username: env.ui.username, password: env.ui.password },
  lockedOut: { username: 'locked_out_user', password: env.ui.password },
  invalid: { username: 'not_a_user', password: 'wrong_password' },
} as const;

export const loginErrors = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  invalidCredentials: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
} as const;
