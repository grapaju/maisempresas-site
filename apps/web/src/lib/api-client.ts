/**
 * Browser client for the site's `/api` (PostgreSQL backend). The session token
 * and user live in localStorage, so signed-in state is only known after hydration.
 */
const API_URL = '/api';
const STORAGE_KEY = 'auth_session';

export type AuthRecord = { id: string; email: string; name: string; role: string; collectionName: string };

type Session = { token: string; record: AuthRecord };
type Listener = (token: string, record: AuthRecord | null) => void;

export class ApiError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

const listeners = new Set<Listener>();

const readSession = (): Session | null => {
	if (typeof window === 'undefined') {
		return null;
	}

	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null;
	} catch {
		return null;
	}
};

const tokenExpired = (token: string): boolean => {
	try {
		const { exp } = JSON.parse(atob(token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))) as { exp: number };

		return exp * 1000 <= Date.now();
	} catch {
		return true;
	}
};

const authStore = {
	get token(): string {
		return readSession()?.token ?? '';
	},
	get record(): AuthRecord | null {
		return readSession()?.record ?? null;
	},
	get isValid(): boolean {
		const { token } = this;

		return Boolean(token) && !tokenExpired(token);
	},
	save(session: Session) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
		listeners.forEach((listener) => listener(session.token, session.record));
	},
	clear() {
		localStorage.removeItem(STORAGE_KEY);
		listeners.forEach((listener) => listener('', null));
	},
	onChange(listener: Listener): () => void {
		listeners.add(listener);

		return () => listeners.delete(listener);
	},
};

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
	const headers: Record<string, string> = {};
	const isForm = init.body instanceof FormData;

	if (init.body !== undefined && !isForm) {
		headers['Content-Type'] = 'application/json';
	}

	if (authStore.isValid) {
		headers.Authorization = `Bearer ${authStore.token}`;
	}

	const response = await fetch(`${API_URL}${path}`, {
		method: init.method ?? 'GET',
		headers,
		body: init.body === undefined ? undefined : isForm ? (init.body as FormData) : JSON.stringify(init.body),
	});

	if (!response.ok) {
		const data = (await response.json().catch(() => ({}))) as { message?: string };

		throw new ApiError(response.status, data.message ?? response.statusText);
	}

	return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

// Records are untyped JSON rows; callers cast them to their own shapes.
type Record_ = { id: string; [field: string]: any };

export type UserRecord = { id: string; email: string; name: string; role: 'admin' | 'member'; created: string };
export type UserInput = { email: string; name: string; role: 'admin' | 'member'; password?: string };

export type MetricsSummary = {
	days: number;
	views: number;
	visitors: number;
	contacts: number;
	daily: { day: string; views: number }[];
	pages: { path: string; views: number }[];
	sources: { source: string; visitors: number }[];
	devices: { device: string; visitors: number }[];
	events: { type: string; label: string; total: number }[];
	contactsBySolution: { solution: string; total: number }[];
};

const collection = (name: string) => {
	const base = `/collections/${name}/records`;

	return {
		getFullList: (options: { sort?: string } = {}) =>
			request<Record_[]>(`${base}${options.sort ? `?sort=${encodeURIComponent(options.sort)}` : ''}`),
		create: (data: unknown) => request<Record_>(base, { method: 'POST', body: data }),
		update: (id: string, data: unknown) => request<Record_>(`${base}/${id}`, { method: 'PATCH', body: data }),
		delete: (id: string) => request<void>(`${base}/${id}`, { method: 'DELETE' }),
	};
};

const api = {
	authStore,
	collection,
	files: {
		getURL: (_record: unknown, filename: string) => (filename ? `/uploads/${encodeURIComponent(filename)}` : ''),
	},
	uploadMedia: (file: File) => {
		const body = new FormData();

		body.set('file', file);

		return request<{ url: string; kind: 'image' | 'video'; name: string; size: number }>('/media', {
			method: 'POST',
			body,
		});
	},
	metricsSummary: (days: number) => request<MetricsSummary>(`/metrics/summary?days=${days}`),
	users: {
		list: () => request<UserRecord[]>('/users'),
		create: (data: UserInput) => request<UserRecord>('/users', { method: 'POST', body: data }),
		update: (id: string, data: Partial<UserInput>) => request<UserRecord>(`/users/${id}`, { method: 'PATCH', body: data }),
		remove: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE' }),
	},
	changePassword: (currentPassword: string, newPassword: string) =>
		request<void>('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),
	async login(email: string, password: string): Promise<Session> {
		const session = await request<Session>('/auth/login', { method: 'POST', body: { email, password } });

		authStore.save(session);

		return session;
	},
	requestPasswordReset: (email: string) => request<void>('/auth/password-reset', { method: 'POST', body: { email } }),
};

// Drop an expired session so guards and menus do not treat it as signed in.
if (typeof window !== 'undefined' && authStore.token && !authStore.isValid) {
	authStore.clear();
}

export default api;

export { api };
