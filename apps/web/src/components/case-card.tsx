import { ImageOff } from 'lucide-react';
import { proofImage, SEGMENT_LABELS, type Proof } from '@/data/content-types';

export function CaseCard({ proof, solutionName, compact = false }: { proof: Proof; solutionName?: string; compact?: boolean }) {
	const image = proofImage(proof.image);
	const tags = [solutionName, SEGMENT_LABELS[proof.segment]].filter(Boolean).join(' · ');

	return (
		<article className={`case-card${proof.slug ? ' has-link' : ''}`}>
			{image ? (
				<img className="case-card-media" src={image} alt={proof.client || proof.title} loading="lazy" />
			) : (
				<div className="case-card-media" aria-hidden="true"><ImageOff size={24} /></div>
			)}
			<div className="case-card-body">
				{tags && <span className="case-tag">{tags}</span>}
				<h3>{proof.slug ? <a href={`/cases/${proof.slug}`}>{proof.title}</a> : proof.title}</h3>
				{proof.highlight && <p className="case-highlight">{proof.highlight}</p>}
				{proof.description && <p>{proof.description}</p>}
				{proof.quote && (
					<blockquote className="case-quote">
						<p>“{(compact && proof.quote_short) || proof.quote}”</p>
						{(proof.quote_author || proof.quote_role) && (
							<footer>
								{proof.quote_author}
								{proof.quote_role ? ` — ${proof.quote_role}` : ''}
							</footer>
						)}
					</blockquote>
				)}
			</div>
		</article>
	);
}
