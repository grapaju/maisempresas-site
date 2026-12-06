import { useLocation, useRouteLoaderData } from 'react-router';
import { MessageCircle } from 'lucide-react';
import { SOLUTION_LINKS } from '@/data/site-links';

const MESSAGES: Record<string, string> = Object.fromEntries(
	SOLUTION_LINKS.map((s) => [s.href, `Olá! Vim pela página da ${s.label} e gostaria de uma proposta.`]),
);

const DEFAULT_MESSAGE = 'Olá! Vim pelo site da Mais Empresas e gostaria de falar com a equipe.';

/** Botão flutuante de WhatsApp, com a mensagem pronta de acordo com a página. */
export function WhatsAppButton() {
	const { pathname } = useLocation();
	const shared = useRouteLoaderData('root') as { whatsappUrl?: string } | undefined;
	const base = shared?.whatsappUrl;

	if (!base || /^\/(admin|login)/.test(pathname)) return null;

	let href = base;

	try {
		const url = new URL(base);

		url.searchParams.set('text', MESSAGES[pathname] ?? DEFAULT_MESSAGE);
		href = url.toString();
	} catch {
		// Endereço fora do padrão: usa exatamente o que foi cadastrado.
	}

	return (
		<a className="whatsapp-float" href={href} target="_blank" rel="noopener noreferrer" aria-label="Falar pelo WhatsApp">
			<MessageCircle size={26} />
			<span>WhatsApp</span>
		</a>
	);
}
