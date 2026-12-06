import { useRouteLoaderData } from 'react-router';
import { groupLogoLight } from '@/data/solutions';
import { SOLUTION_LINKS } from '@/data/site-links';
import { PRIVACY_PATH } from '@/data/privacy-policy';
import { SUPPORT_BUTTON_LABEL, SUPPORT_PORTAL_URL } from '@/data/support-config';
import { openCookiePreferences } from '@/lib/cookie-consent';
import { ObfuscatedEmail } from '@/components/obfuscated-email';

export function SiteFooter() {
	const shared = useRouteLoaderData('root') as
		| { footerLine1?: string; footerLine2?: string; contactEmailEnc?: string; contactPhone?: string; clientAreaUrl?: string }
		| undefined;
	const supportHref = shared?.clientAreaUrl || SUPPORT_PORTAL_URL || '/#suporte';
	const line1 = shared?.footerLine1 || 'Um mundo mais conectado, seguro e sustentável.';
	const line2 = shared?.footerLine2 ?? '';
	const emailEnc = shared?.contactEmailEnc;
	const phone = shared?.contactPhone;

	return (
		<footer className="site-footer">
			<div className="footer-top">
				<div className="footer-intro"><a href="/#inicio" className="brand brand-image footer-brand" aria-label="Mais Empresas — início"><img src={groupLogoLight} alt="MAIS Empresas" /></a><p>{line1}{line2 && <><br />{line2}</>}</p>{(emailEnc || phone) && <p className="footer-contact">{emailEnc && <ObfuscatedEmail encoded={emailEnc} />}{emailEnc && phone && <br />}{phone && <a href={`tel:${phone.startsWith('+') ? '' : '+55'}${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>}</p>}</div>
				<div className="footer-links"><strong>Empresas do grupo</strong>{SOLUTION_LINKS.map((s) => <a key={s.slug} href={s.href}>{s.label}</a>)}<span className="footer-soon">MAIS Pesquisas · em breve</span></div>
				<div className="footer-links"><strong>Conecte-se</strong><a href="/cases">Cases</a><a href="/midia">Na mídia</a><a href={supportHref}>{SUPPORT_BUTTON_LABEL}</a><a href="/#contato">Contato</a><a href={PRIVACY_PATH}>Política de privacidade</a><button type="button" onClick={openCookiePreferences}>Configurações de cookies</button></div>
			</div>
			<div className="footer-bottom"><span>© 2026 Mais Empresas. Todos os direitos reservados.</span><a href="/#inicio">Voltar ao início ↑</a></div>
		</footer>
	);
}
