import { CaseCard } from '@/components/case-card';
import type { Proof } from '@/data/content-types';

export function Cases({ proofs, solutionNames }: { proofs: Proof[]; solutionNames: Record<string, string> }) {
	if (proofs.length === 0) return null;

	const ordered = [...proofs.filter((p) => p.featured), ...proofs.filter((p) => !p.featured)].slice(0, 3);

	return (
		<section className="cases section-rail" id="cases">
			<p className="section-kicker">Cases</p>
			<h2>Cases em destaque</h2>
			<div className="cases-grid">
				{ordered.map((p) => (
					<CaseCard key={p.id} proof={p} solutionName={solutionNames[p.solution]} compact />
				))}
			</div>
			<a className="button secondary cases-more" href="/cases">Ver todos os cases</a>
		</section>
	);
}
