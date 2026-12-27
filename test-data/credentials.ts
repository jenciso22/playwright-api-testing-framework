/** Restful-Booker's public demo admin account; override with API_USERNAME / API_PASSWORD */
export const adminCredentials = {
  username: process.env.API_USERNAME ?? 'admin',
  password: process.env.API_PASSWORD ?? 'password123',
} as const;

export const invalidCredentials = { username: 'admin', password: 'wrong-password' } as const;

export type Credentials = { username: string; password: string };
