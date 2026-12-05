import { CaseCard } from '@/components/case-card';
import type { Proof } from '@/data/content-types';

export function ExperienceProofs({ proofs, tone }: { proofs: Proof[]; tone?: 'white' | 'light' }) {
	if (!proofs || proofs.length === 0) return null;

	return (
		<section className={`proofs section-rail${tone ? ` tone-${tone}` : ''}`} id="provas">
			<div className="section-label">
				<span>PROJETOS REALIZADOS</span>
				<span>CASES</span>
			</div>
			<div className="proofs-heading">
				<h2>
					Projetos <em>realizados.</em>
				</h2>
			</div>
			<div className="cases-grid">
				{proofs.map((p) => (
					<CaseCard key={p.id} proof={p} />
				))}
			</div>
		</section>
	);
}
