import { ArrowUpRight } from 'lucide-react';
import type { PressItem } from '@/data/content-types';

const dateLabel = (value: string) => {
	const date = value ? new Date(`${value}T12:00:00`) : null;

	return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '';
};

const imageSrc = (src: string) => (/^(https?:)?\/\//.test(src) || src.startsWith('/') ? src : `/uploads/${encodeURIComponent(src)}`);

export function PressCard({ item }: { item: PressItem }) {
	const content = (
		<>
			{item.image && <img className="press-image" src={imageSrc(item.image)} alt="" loading="lazy" />}
			<div className="press-body">
				<span className="case-tag">{[item.outlet, dateLabel(item.published_at)].filter(Boolean).join(' · ')}</span>
				<h3>{item.title}</h3>
				{item.url && <span className="press-link">Ler matéria <ArrowUpRight size={14} /></span>}
			</div>
		</>
	);

	return item.url ? (
		<a className="press-card" href={item.url} target="_blank" rel="noopener noreferrer">{content}</a>
	) : (
		<div className="press-card">{content}</div>
	);
}

export function Press({ items }: { items: PressItem[] }) {
	if (items.length === 0) return null;

	return (
		<section className="press section-rail" id="midia">
			<p className="section-kicker">Na imprensa</p>
						<h2>A Mais Empresas na imprensa</h2>
						<p className="lead-text">Nossos projetos já foram destaque na TV e na internet.</p>
			<div className="press-grid">
				{items.slice(0, 3).map((item) => (
					<PressCard key={item.id} item={item} />
				))}
			</div>
			<a className="button secondary cases-more" href="/midia">Ver todas as matérias</a>
		</section>
	);
}
