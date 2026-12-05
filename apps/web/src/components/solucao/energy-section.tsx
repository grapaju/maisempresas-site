import type { Card } from '@/data/solution-content';

/**
 * Seção "Energia limpa e autônoma" da página MAIS Tecnologia, mantida isolada:
 * para removê-la, apague este arquivo, o item `{ type: 'energy' }` em solution-content.ts e o caso 'energy' em solution-sections.tsx.
 */
const CARDS: Card[] = [
	{ title: 'OMNIFLOW', text: 'Sistema híbrido de geração de energia solar e eólica para uso residencial, comercial, telecomunicações, Wi-Fi e iluminação urbana.' },
	{ title: 'OMNILED', text: 'Plataforma de iluminação autônoma (off grid) com turbina eólica silenciosa e células fotovoltaicas, com sensor de presença. Pode alimentar Wi-Fi, câmeras IP e estações meteorológicas.' },
	{ title: 'Gerador fotovoltaico', text: 'Painéis conectados à rede: o excedente vira créditos de energia para usar à noite ou nos meses seguintes.' },
];

export function EnergySection({ className }: { className: string }) {
	return (
		<section className={className}>
			<p className="section-kicker">Sustentabilidade</p>
			<h2>Energia limpa e autônoma</h2>
			<p className="lead-text">Sustentabilidade e custo-benefício também fazem parte da solução, com sistemas de geração solar e eólica.</p>
			<div className="feature-grid cols-3">
				{CARDS.map((c) => (
					<div className="feature-card" key={c.title}>
						<h3>{c.title}</h3>
						<p>{c.text}</p>
					</div>
				))}
			</div>
		</section>
	);
}
