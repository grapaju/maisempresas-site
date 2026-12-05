import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useRouteLoaderData } from 'react-router';
import { useDisclosure } from '@/hooks/use-disclosure';
import { groupLogo } from '@/data/solutions';
import { SUPPORT_BUTTON_LABEL, SUPPORT_PORTAL_URL } from '@/data/support-config';

const NAV = [
	['Soluções', '/#necessidade'],
	['Empresas do grupo', '/#solucoes'],
	['Cases', '/#cases'],
	['Sobre', '/#grupo'],
	['Suporte', '/#suporte'],
	['Contato', '/#contato'],
].filter(([label]) => label !== SUPPORT_BUTTON_LABEL);

export function SiteHeader() {
	const menu = useDisclosure();
	const shared = useRouteLoaderData('root') as { clientAreaUrl?: string } | undefined;
	const clientArea = shared?.clientAreaUrl || SUPPORT_PORTAL_URL || '/#suporte';

	return (
		<header className="site-header">
			<a href="/#inicio" className="brand brand-image" aria-label="Mais Empresas — início"><img src={groupLogo} alt="MAIS Empresas" /></a>
			<nav className="desktop-nav" aria-label="Navegação principal">{NAV.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
			<div className="header-actions">
				<a href={clientArea} className="header-cta">{SUPPORT_BUTTON_LABEL}</a>
				<button className="menu-toggle" {...menu.triggerProps} aria-label={menu.isOpen ? 'Fechar menu' : 'Abrir menu'}>{menu.isOpen ? <X /> : <Menu />}</button>
			</div>
			{menu.isOpen && <nav className="mobile-nav" {...menu.panelProps} aria-label="Navegação móvel">{NAV.map(([label, href]) => <a key={href} onClick={menu.close} href={href}>{label}</a>)}<a onClick={menu.close} href={clientArea}>{SUPPORT_BUTTON_LABEL} <ArrowUpRight size={18} /></a></nav>}
		</header>
	);
}
