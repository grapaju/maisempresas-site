import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useRouteLoaderData } from 'react-router';
import { useDisclosure } from '@/hooks/use-disclosure';
import { groupLogo } from '@/data/solutions';

export function SiteHeader() {
	const menu = useDisclosure();
	const shared = useRouteLoaderData('root') as { clientAreaUrl?: string } | undefined;
	const clientArea = shared?.clientAreaUrl || '/#suporte';

	return (
		<header className="site-header">
			<a href="/#inicio" className="brand brand-image" aria-label="Mais Empresas — início"><img src={groupLogo} alt="MAIS Empresas" /></a>
			<nav className="desktop-nav" aria-label="Navegação principal"><a href="/#necessidade">Soluções</a><a href="/#solucoes">Empresas do grupo</a><a href="/#cases">Cases</a><a href="/#grupo">Sobre</a><a href="/#suporte">Suporte</a><a href="/#contato">Contato</a></nav>
			<div className="header-actions">
				<a href={clientArea} className="header-cta">Área do cliente</a>
				<button className="menu-toggle" {...menu.triggerProps} aria-label={menu.isOpen ? 'Fechar menu' : 'Abrir menu'}>{menu.isOpen ? <X /> : <Menu />}</button>
			</div>
			{menu.isOpen && <nav className="mobile-nav" {...menu.panelProps} aria-label="Navegação móvel"><a onClick={menu.close} href="/#necessidade">Soluções</a><a onClick={menu.close} href="/#solucoes">Empresas do grupo</a><a onClick={menu.close} href="/#cases">Cases</a><a onClick={menu.close} href="/#grupo">Sobre</a><a onClick={menu.close} href="/#suporte">Suporte</a><a onClick={menu.close} href="/#contato">Contato</a><a onClick={menu.close} href={clientArea}>Área do cliente <ArrowUpRight size={18} /></a></nav>}
		</header>
	);
}
