/** Password hashing (scrypt) and signed session tokens (HMAC-SHA256). */
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
const KEY_LENGTH = 64;

export type TokenPayload = { sub: string; role: string; exp: number };

const secret = (): string => {
	const value = process.env.JWT_SECRET;

	if (value) {
		return value;
	}

	if (process.env.NODE_ENV === 'production') {
		throw new Error('JWT_SECRET is not set');
	}

	return 'development-only-secret';
};

const scryptAsync = (password: string, salt: Buffer): Promise<Buffer> =>
	new Promise((resolve, reject) => {
		scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
	});

export const hashPassword = async (password: string): Promise<string> => {
	const salt = randomBytes(16);
	const key = await scryptAsync(password, salt);

	return `${salt.toString('hex')}:${key.toString('hex')}`;
};

export const verifyPassword = async (password: string, stored: string): Promise<boolean> => {
	const [saltHex, keyHex] = stored.split(':');

	if (!saltHex || !keyHex) {
		return false;
	}

	const expected = Buffer.from(keyHex, 'hex');
	const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'));

	return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const sign = (body: string): string => createHmac('sha256', secret()).update(body).digest('base64url');

export const createToken = (user: { id: string; role: string }): string => {
	const payload: TokenPayload = {
		sub: user.id,
		role: user.role,
		exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
	};
	const body = Buffer.from(JSON.stringify(payload)).toString('base64url');

	return `${body}.${sign(body)}`;
};

export const verifyToken = (token: string | undefined): TokenPayload | null => {
	const [body, signature] = token?.split('.') ?? [];

	if (!body || !signature) {
		return null;
	}

	const expected = Buffer.from(sign(body));
	const received = Buffer.from(signature);

	if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
		return null;
	}

	try {
		const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as TokenPayload;

		return payload.exp > Date.now() / 1000 ? payload : null;
	} catch {
		return null;
	}
};
