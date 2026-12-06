import { useEffect, useState } from 'react';

/** Mesma codificação de `encodeEmail` em content.server.ts: base64 do endereço, invertido. */
const decodeEmail = (encoded: string): string => {
	try {
		return atob([...encoded].reverse().join(''));
	} catch {
		return '';
	}
};

/**
 * Link de e-mail montado só no navegador: o endereço não aparece no HTML nem nos dados
 * enviados pelo servidor, o que impede a coleta por robôs que não executam JavaScript.
 */
export function ObfuscatedEmail({ encoded }: { encoded?: string }) {
	const [email, setEmail] = useState('');

	useEffect(() => {
		setEmail(encoded ? decodeEmail(encoded) : '');
	}, [encoded]);

	if (!email) return null;

	return <a href={`mailto:${email}`}>{email}</a>;
}
