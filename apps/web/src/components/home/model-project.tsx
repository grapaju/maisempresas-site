import type { SiteSettings } from '@/data/site-defaults';

export function ModelProject({ settings: s }: { settings: SiteSettings }) {
	return (
		<section className="model-project section-rail" id="projeto-modelo">
			<div className="model-grid">
				{s.model_image ? (
					<img className="model-photo" src={s.model_image} alt={s.model_title} loading="lazy" />
				) : (
					<div className="ph-block" role="img" aria-label="Espaço reservado para a foto aérea do Jardins de Monet Thermas Residence">
						[foto aérea do Jardins de Monet Thermas Residence]
					</div>
				)}
				<div>
					<p className="section-kicker">Projeto modelo · InCo</p>
					<h2>{s.model_title}</h2>
					<p className="lead-text">{s.model_text}</p>
					<div className="model-figures">
						{s.model_figures.map((f) => (
							<div key={f.label}>
								<strong>{f.value}</strong>
								<span>{f.label}</span>
							</div>
						))}
					</div>
					<a className="button primary" href="#cases">Ver o case completo</a>
				</div>
			</div>
		</section>
	);
}
