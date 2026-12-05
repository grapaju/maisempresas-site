import type { Figure } from '@/data/site-defaults';

export function StatsBand({ stats }: { stats: Figure[] }) {
	return (
		<section className="stats-band" aria-label="O grupo em números">
			{stats.map((s) => (
				<div key={s.value + s.label}>
					<strong>{s.value}</strong>
					<span>{s.label}</span>
				</div>
			))}
		</section>
	);
}
