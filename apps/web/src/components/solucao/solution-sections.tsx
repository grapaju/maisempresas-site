import {
	Box,
	Briefcase,
	Building2,
	Camera,
	Gauge,
	GraduationCap,
	HardDrive,
	HardHat,
	Hotel,
	KeyRound,
	LayoutDashboard,
	MapPin,
	Mic,
	PlayCircle,
	Phone,
	Radio,
	ShieldCheck,
	ShoppingBag,
	Tv,
	Wifi,
	type LucideIcon,
} from 'lucide-react';
import type { Card, Section } from '@/data/solution-content';
import { EnergySection } from '@/components/solucao/energy-section';

const ICONS: Record<string, LucideIcon> = {
	wifi: Wifi, tv: Tv, phone: Phone, camera: Camera, gauge: Gauge, layout: LayoutDashboard, shield: ShieldCheck, key: KeyRound,
	disk: HardDrive, pin: MapPin, audio: Mic, box: Box, play: PlayCircle, home: Building2, hardhat: HardHat, briefcase: Briefcase,
	shopping: ShoppingBag, hotel: Hotel, graduation: GraduationCap, radio: Radio,
};

const Icon = ({ name }: { name?: string }) => {
	const Component = name ? ICONS[name] : undefined;

	return Component ? <span className="feature-icon"><Component size={22} aria-hidden="true" /></span> : null;
};

const Heading = ({ kicker, title }: { kicker?: string; title: string }) => (
	<>
		{kicker && <p className="section-kicker">{kicker}</p>}
		<h2>{title}</h2>
	</>
);

const CardGrid = ({ cards, columns = 3 }: { cards: Card[]; columns?: 3 | 4 }) => (
	<div className={`feature-grid cols-${columns}`}>
		{cards.map((c) => (
			<div className="feature-card" key={c.title}>
				<Icon name={c.icon} />
				<h3>{c.title}</h3>
				<p>{c.text}</p>
			</div>
		))}
	</div>
);

/** Uma seção de conteúdo, escolhida pelo tipo; o fundo alterna conforme a posição na página. */
export function SolutionSection({ section, tone }: { section: Section; tone: 'white' | 'light' }) {
	const className = `section-rail sol-section tone-${tone}`;

	switch (section.type) {
		case 'cards':
			return (
				<section className={className} id={section.id}>
					<Heading kicker={section.kicker} title={section.title} />
					{section.intro && <p className="lead-text">{section.intro}</p>}
					<CardGrid cards={section.cards} columns={section.columns} />
				</section>
			);
		case 'columns':
			return (
				<section className={className}>
					<Heading kicker={section.kicker} title={section.title} />
					<div className="column-grid">
						{section.cards.map((c) => (
							<div className="column-card" key={c.title}>
								<h3>{c.title}</h3>
								<p>{c.text}</p>
							</div>
						))}
					</div>
				</section>
			);
		case 'timeline':
			return (
				<section className={className}>
					<Heading kicker={section.kicker} title={section.title} />
					{section.intro && <p className="lead-text">{section.intro}</p>}
					<ol className="timeline">
						{section.steps.map((s, i) => (
							<li key={s}>
								<span className="timeline-number">{i + 1}</span>
								<span>{s}</span>
							</li>
						))}
					</ol>
				</section>
			);
		case 'icons':
			return (
				<section className={className}>
					<Heading kicker={section.kicker} title={section.title} />
					<ul className="icon-grid">
						{section.items.map((item) => (
							<li key={item.label}>
								<Icon name={item.icon} />
								<span>{item.label}</span>
							</li>
						))}
					</ul>
				</section>
			);
		case 'steps':
			return (
				<section className={className}>
					<Heading kicker={section.kicker} title={section.title} />
					<ol className="step-grid">
						{section.steps.map((s, i) => (
							<li key={s.title}>
								<span className="timeline-number">{i + 1}</span>
								<h3>{s.title}</h3>
								<p>{s.text}</p>
							</li>
						))}
					</ol>
				</section>
			);
		case 'text':
			return (
				<section className={className} id={section.id}>
					<Heading kicker={section.kicker} title={section.title} />
					{section.paragraphs.map((p) => (
						<p className="lead-text" key={p}>{p}</p>
					))}
					{section.link && <a className="button secondary section-link" href={section.link.href}>{section.link.label}</a>}
				</section>
			);
		case 'image-text':
			return (
				<section className={className}>
					<div className="image-text">
						<div>
							<Heading kicker={section.kicker} title={section.title} />
							{section.paragraphs.map((p) => (
								<p className="lead-text" key={p}>{p}</p>
							))}
						</div>
						<img src={section.image} alt={section.alt} loading="lazy" />
					</div>
				</section>
			);
		case 'table':
			return (
				<section className={className}>
					<Heading kicker={section.kicker} title={section.title} />
					{section.intro && <p className="lead-text">{section.intro}</p>}
					<div className="table-scroll" tabIndex={0} role="region" aria-label={section.title}>
						<table className="spec-table">
							<thead>
								<tr>
									{section.columns.map((c) => (
										<th key={c} scope="col">{c}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{section.rows.map((row) => (
									<tr key={row[0]}>
										{row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{section.note && <p className="table-note">{section.note}</p>}
				</section>
			);
		case 'facts':
			return (
				<section className={className}>
					<div className="facts-grid">
						<div>
							<Heading kicker={section.kicker} title={section.title} />
							{section.paragraphs.map((p) => (
								<p className="lead-text" key={p}>{p}</p>
							))}
							<div className="fact-row">
								{section.facts.map((f) => (
									<div key={f.label}>
										<strong>{f.value}</strong>
										<span>{f.label}</span>
									</div>
								))}
							</div>
						</div>
						{section.list && (
							<div className="chip-block">
								<h3>{section.list.title}</h3>
								<ul className="chips">
									{section.list.items.map((i) => (
										<li key={i}>{i}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				</section>
			);
		case 'infographic':
			return (
				<section className={className}>
					<div className={section.image ? 'image-text' : 'text-only'}>
						<div>
							<Heading kicker={section.kicker} title={section.title} />
							{section.paragraphs.map((p) => (
								<p className="lead-text" key={p}>{p}</p>
							))}
							{section.chips && (
								<>
									<h3 className="chips-title">Veículos atendidos</h3>
									<ul className="chips">
										{section.chips.map((c) => (
											<li key={c}>{c}</li>
										))}
									</ul>
								</>
							)}
						</div>
						{section.image && <img className="infographic" src={section.image} alt={section.alt ?? ''} loading="lazy" />}
					</div>
				</section>
			);
		case 'energy':
			return <EnergySection className={className} />;
	}
}
