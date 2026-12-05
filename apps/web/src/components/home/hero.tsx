import type { SiteSettings } from '@/data/site-defaults';

/** Frase aprovada que aparece no topo da home, acima do título. */
const HERO_TAGLINE = 'Um mundo mais conectado, seguro e sustentável.';

export function Hero({ settings: s }: { settings: SiteSettings }) {
	return (
		<section className="hero" id="inicio">
			<div className="hero-heading">
				<div className="hero-copy">
					<p className="eyebrow">{s.hero_eyebrow}</p>
					<p className="hero-tagline">{HERO_TAGLINE}</p>
					<h1>{s.hero_title} <em>{s.hero_title_em}</em>{s.hero_title_end}</h1>
					<p className="hero-subtitle">{s.hero_subtitle}</p>
					<div className="hero-actions">
						<a className="button primary" href="#solucoes">{s.hero_cta}</a>
						<a className="button secondary" href="/#contato">Solicite uma proposta</a>
					</div>
				</div>
				<div className="iceberg-art" aria-label="Ilustração de um iceberg representando soluções integradas" role="img">
					<svg viewBox="0 0 400 440" aria-hidden="true">
						<defs><linearGradient id="iceberg-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#27AAE1" /><stop offset="1" stopColor="#0071A6" /></linearGradient></defs>
						<polygon points="140,150 185,75 215,105 248,38 290,150" fill="#fff" stroke="#27AAE1" strokeWidth="3" />
						<polygon points="95,150 305,150 335,235 292,335 232,412 172,392 120,308 70,222" fill="url(#iceberg-gradient)" />
						<line x1="0" y1="150" x2="400" y2="150" stroke="#0071A6" strokeWidth="3" />
						<circle cx="248" cy="28" r="9" fill="none" stroke="#27AAE1" strokeWidth="4" />
					</svg>
					<div className="iceberg-legend">
						<span className="iceberg-label iceberg-label-top">Acima: conectividade</span>
						<span className="iceberg-label iceberg-label-bottom">Abaixo: tudo integrado</span>
					</div>
				</div>
			</div>
		</section>
	);
}
