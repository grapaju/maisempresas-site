import { useLocation, useRouteLoaderData } from 'react-router';
import { MessageCircle } from 'lucide-react';

const MESSAGES: Record<string, string> = {
	'/solucoes/wifi': 'Olá! Vim pela página da MAIS Wi-Fi e gostaria de uma proposta.',
	'/solucoes/tecnologia': 'Olá! Vim pela página da MAIS Tecnologia e gostaria de uma proposta.',
	'/solucoes/guias': 'Olá! Vim pela página da MAIS GuIAs e gostaria de uma proposta.',
};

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
		<a className="whatsapp-float" href={href} target="_blank" rel="noreferrer" aria-label="Falar pelo WhatsApp">
			<MessageCircle size={26} />
			<span>WhatsApp</span>
		</a>
	);
}
