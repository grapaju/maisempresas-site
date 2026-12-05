import { useRouteLoaderData } from 'react-router';
import { groupLogoLight } from '@/data/solutions';
import { openCookiePreferences } from '@/lib/cookie-consent';

export function SiteFooter() {
	const shared = useRouteLoaderData('root') as
		| { footerLine1?: string; footerLine2?: string; contactEmail?: string; contactPhone?: string }
		| undefined;
	const line1 = shared?.footerLine1 || 'Um mundo mais conectado, seguro e sustentável.';
	const line2 = shared?.footerLine2 ?? '';
	const email = shared?.contactEmail;
	const phone = shared?.contactPhone;

	return (
		<footer className="site-footer">
			<div className="footer-top">
				<div className="footer-intro"><a href="/#inicio" className="brand brand-image footer-brand" aria-label="Mais Empresas — início"><img src={groupLogoLight} alt="MAIS Empresas" /></a><p>{line1}{line2 && <><br />{line2}</>}</p>{(email || phone) && <p className="footer-contact">{email && <a href={`mailto:${email}`}>{email}</a>}{email && phone && <br />}{phone && <a href={`tel:${phone.startsWith('+') ? '' : '+55'}${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>}</p>}</div>
				<div className="footer-links"><strong>Empresas do grupo</strong><a href="/solucoes/tecnologia">MAIS Tecnologia</a><a href="/solucoes/wifi">MAIS Wi-Fi</a><a href="/solucoes/guias">MAIS GuIAs</a><span className="footer-soon">MAIS Pesquisas · em breve</span></div>
				<div className="footer-links"><strong>Conecte-se</strong><a href="/cases">Cases</a><a href="/midia">Na mídia</a><a href="/#suporte">Área do cliente</a><a href="/#contato">Contato</a><a href="/#privacidade">Política de privacidade (LGPD)</a><button type="button" onClick={openCookiePreferences}>Configurações de cookies</button></div>
			</div>
			<div className="footer-bottom"><span>© 2026 Mais Empresas. Todos os direitos reservados.</span><a href="/#inicio">Voltar ao início ↑</a></div>
		</footer>
	);
}
