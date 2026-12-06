import type { Client, Partner } from '@/data/content-types';

const logoImage = (src: string) => (/^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `/uploads/${encodeURIComponent(src)}`);

function LogoStrip({ title, items }: { title: string; items: { id: string; name: string; logo: string; link?: string }[] }) {
	const shown = items.filter((i) => i.logo);

	if (shown.length === 0) return null;

	return (
		<div className="logo-block">
			<h3 className="logo-title">{title}</h3>
			<ul className="partners-logos">
				{shown.map((i) => (
					<li key={i.id}>
						{i.link ? (
							<a href={i.link} target="_blank" rel="noopener noreferrer" aria-label={i.name}>
								<img src={logoImage(i.logo)} alt={i.name} loading="lazy" />
							</a>
						) : (
							<img src={logoImage(i.logo)} alt={i.name} loading="lazy" />
						)}
					</li>
				))}
			</ul>
		</div>
	);
}

const HOME_CLIENTS = 8;
const HOME_PARTNERS = 6;

/** Na home mostra só os primeiros logos (a ordem é definida no admin); a lista completa fica em /cases. */
export function Partners({ clients, partners, all = false }: { clients: Client[]; partners: Partner[]; all?: boolean }) {
	const shownClients = all ? clients : clients.slice(0, HOME_CLIENTS);
	const shownPartners = all ? partners : partners.slice(0, HOME_PARTNERS);
	const certifications = shownPartners.filter((p) => p.kind === 'certificacao');
	const others = shownPartners.filter((p) => p.kind !== 'certificacao');

	if (!clients.some((c) => c.logo) && !partners.some((p) => p.logo)) {
		return null;
	}

	return (
		<section className={`partners section-rail${all ? ' partners-full' : ''}`} id="parceiros">
			<h2 className="partners-heading">Quem confia na Mais Empresas</h2>
			<LogoStrip title="Clientes" items={shownClients} />
			<div className="logo-column">
				<LogoStrip title="Registros e certificações" items={certifications} />
				<LogoStrip title="Parceiros" items={others} />
			</div>
			{!all && (clients.length > HOME_CLIENTS || partners.length > HOME_PARTNERS) && (
				<a className="button secondary partners-more" href="/cases#parceiros">Ver todos os clientes e parceiros</a>
			)}
		</section>
	);
}
