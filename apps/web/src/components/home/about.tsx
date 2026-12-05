import { ArrowUpRight } from 'lucide-react';
import type { SiteSettings } from '@/data/site-defaults';

export function About({ settings: s }: { settings: SiteSettings }) {
	return (
		<section id="grupo" className="about section-rail">
			<div className="about-grid">
				<div>
					<p className="section-kicker">Abaixo da superfície</p>
					<h2>Conectividade é só a ponta do <em>iceberg.</em></h2>
					<p className="about-lead">{s.about_lead}</p>
					{s.about_body.map((p, i) => <p className="about-body" key={i}>{p}</p>)}
					<a className="text-link" href="#solucoes">{s.about_link} <ArrowUpRight size={18} /></a>
				</div>
				<div className="about-pillars" aria-label="Áreas de atuação">
					<div><strong>Conectividade</strong><span>Fibra óptica e Wi-Fi</span></div>
					<div><strong>Segurança</strong><span>CFTV, acesso e perímetro</span></div>
					<div><strong>Telemetria</strong><span>Água, gás e energia em tempo real</span></div>
					<div><strong>Inteligência</strong><span>Análise de vídeo com IA</span></div>
				</div>
			</div>
			<div className="purpose-band"><p>{s.purpose_line} <strong>{s.purpose_strong}</strong></p></div>
		</section>
	);
}
