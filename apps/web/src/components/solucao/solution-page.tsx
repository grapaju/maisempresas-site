import { ArrowLeft, Check } from 'lucide-react';
import type { SolutionRecord } from '@/data/site-defaults';
import { solutionLogo } from '@/data/solutions';
import { SOLUTION_CONTENT } from '@/data/solution-content';
import type { Proof } from '@/data/content-types';
import { ExperienceProofs } from '@/components/home/experience-proofs';
import { Faq } from '@/components/home/faq';
import { SolutionSection } from '@/components/solucao/solution-sections';

type FaqItem = { id: string; question: string; answer: string };
type Tone = 'white' | 'light';

export function SolutionPage({
	solution,
	proofs,
	faqs,
}: {
	solution: SolutionRecord;
	proofs: Proof[];
	faqs: FaqItem[];
}) {
	const content = SOLUTION_CONTENT[solution.slug];
	const ctaLink = `/?solucao=${solution.slug}#contato`;
	const ctaText = solution.cta_text || 'Solicite uma proposta';
	const sections = content?.sections ?? [];

	// Os fundos alternam entre branco e azul-claro, começando em branco logo abaixo do topo.
	let next = 0;
	const toneOf = (): Tone => (next++ % 2 === 0 ? 'white' : 'light');
	const introTone = toneOf();
	const sectionTones = sections.map(() => toneOf());
	const proofsTone = proofs.length > 0 ? toneOf() : undefined;
	const faqTone = faqs.length > 0 ? toneOf() : undefined;
	const hero = content?.heroImage;

	return (
		<main className="solution-page" data-solution={solution.slug}>
			<section className="detail-hero section-rail">
				<a href="/#solucoes" className="back-link">
					<ArrowLeft size={16} /> Todas as soluções
				</a>
				<div className="detail-heading">
					<div>
						<p className="eyebrow">MAIS EMPRESAS / {solution.name.toUpperCase()}</p>
						<h1>{solution.tagline}</h1>
						<p className="detail-intro">{solution.description}</p>
						<a className="button primary" href={ctaLink}>
							{ctaText}
						</a>
					</div>
					{hero ? (
						<div className="detail-photo">
							<img src={hero.src} alt={hero.alt} width="1000" height="549" />
						</div>
					) : (
						<div className="detail-logo">
							<img src={solutionLogo(solution.slug, solution.logo)} alt={`Logo ${solution.name}`} width="585" height="366" />
						</div>
					)}
				</div>
			</section>

			<section className={`detail-content section-rail sol-section tone-${introTone}`}>
				<div className="detail-grid">
					<div>
						<p className="section-kicker">A solução</p>
						<h2>{content?.solutionTitle ?? solution.tagline}</h2>
					</div>
					<div>
						{(content?.solutionText ?? [solution.detail]).map((p) => (
							<p className="detail-lead" key={p}>{p}</p>
						))}
						<ul className="detail-list">
							{(solution.items ?? []).map((item) => (
								<li key={item}>
									<Check size={16} />
									{item}
								</li>
							))}
						</ul>
					</div>
				</div>
				{content?.solutionImage && (
					<img className="solution-diagram" src={content.solutionImage.src} alt={content.solutionImage.alt} loading="lazy" />
				)}
			</section>

			{sections.map((s, i) => (
				<SolutionSection key={`${s.type}-${i}`} section={s} tone={sectionTones[i]} />
			))}

			<ExperienceProofs proofs={proofs} tone={proofsTone} />
			<Faq faqs={faqs} tone={faqTone} />

			<section className="detail-cta section-rail">
				<div>
					<h2>{content?.closing.title ?? 'Vamos conversar sobre o seu projeto?'}</h2>
				</div>
				<a className="button primary" href={ctaLink}>
					{content?.closing.button ?? 'Falar com um especialista'}
				</a>
			</section>
		</main>
	);
}
