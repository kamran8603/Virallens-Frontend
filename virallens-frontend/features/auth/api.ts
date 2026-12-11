import { ApiError, request } from '../../lib/api';

export { errorMessage } from '../../lib/api';

type Credentials = { email: string; password: string };
type User = { id: string; name: string; email: string };
type Message = { message: string };
export type Profile = { userId: string };

function post<T>(path: string, body?: object) {
  return request<T>('/api/auth/' + path, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
}

export const api = {
  signup: (credentials: Credentials & { name: string }) => post<Message & { user: User }>('signup', credentials),
  login: (credentials: Credentials) => post<Message>('login', credentials),
  logout: () => post<Message>('logout'),
  async profile(): Promise<Profile | null> {
    try {
      const profile = await request<Profile>('/api/auth/profile');
      if (typeof profile.userId !== 'string' || !profile.userId) {
        throw new Error('The profile API did not return a user ID.');
      }
      return profile;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
};
