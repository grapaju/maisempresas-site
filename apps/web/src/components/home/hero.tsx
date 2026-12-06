import type { SiteSettings } from '@/data/site-defaults';
import { IcebergArt } from '@/components/home/iceberg-art';

/** Frase aprovada que aparece no topo da home, acima do título. */
const HERO_TAGLINE = 'Um mundo mais conectado, seguro e sustentável.';

/** Impede que "Wi-Fi" quebre em "Wi-" / "Fi" em telas estreitas. */
const keepWifiTogether = (text: string) =>
	text.split(/(Wi-Fi)/g).map((part, index) => (part === 'Wi-Fi' ? <span key={index} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part));

export function Hero({ settings: s }: { settings: SiteSettings }) {
	return (
		<section className="hero" id="inicio">
			<div className="hero-heading">
				<div className="hero-copy">
					<p className="eyebrow">{s.hero_eyebrow}</p>
					<p className="hero-tagline">{HERO_TAGLINE}</p>
					<h1>{keepWifiTogether(s.hero_title)} <em>{keepWifiTogether(s.hero_title_em)}</em>{keepWifiTogether(s.hero_title_end)}</h1>
					<p className="hero-subtitle">{s.hero_subtitle}</p>
					<div className="hero-actions">
						<a className="button primary" href="#solucoes">{s.hero_cta}</a>
						<a className="button secondary" href="/#contato">Solicite uma proposta</a>
					</div>
				</div>
				<IcebergArt />
			</div>
		</section>
	);
}
