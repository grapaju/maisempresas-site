import { redirect } from 'react-router';
import pb from '@/lib/api-client';

/**
 * Guard for the admin area. The session lives in localStorage, so this runs in
 * `clientLoader`. Requires an authenticated `users` record whose `role` is
 * `admin`; otherwise redirects to /login.
 */
export function requireAdmin(redirectTo = '/login') {
	const record = pb.authStore.record as { role?: string } | null;

	if (!pb.authStore.isValid || !record || record.role !== 'admin') {
		throw redirect(redirectTo);
	}

	return record;
}

export default requireAdmin;
