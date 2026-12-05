import { ArrowUpRight, Check } from 'lucide-react';
import { solutionLogo } from '@/data/solutions';
import type { SolutionRecord } from '@/data/site-defaults';

export function Solutions({ solutions }: { solutions: SolutionRecord[] }) {
	return (
		<section id="solucoes" className="solutions section-rail">
			<p className="section-kicker">Empresas do grupo</p>
			<div className="solutions-heading">
				<h2>Uma marca para cada <em>solução.</em></h2>
				<p>Três frentes de atuação.<br />Tecnologias complementares para os desafios do seu negócio.</p>
			</div>
			<div className="solution-grid">
				{solutions.map((solution) => (
					<article className="solution" key={solution.id}>
						<div className="solution-top"><img className="solution-logo" src={solutionLogo(solution.slug, solution.logo)} alt={`Logo ${solution.name}`} /><span>/{solution.number}</span></div>
						<h3>{solution.name}</h3>
						<p className="solution-tagline">{solution.tagline}</p>
						<p className="solution-description">{solution.description}</p>
						<ul>{(solution.items ?? []).map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
						<a className="solution-more" href={`/solucoes/${solution.slug}`}>Conheça {solution.name} <ArrowUpRight size={18} /></a>
					</article>
				))}
			</div>
			<div className="solution-soon">
				<img src="/logos/logo-pesquisas-colorido.svg" alt="MAIS Pesquisas" loading="lazy" />
				<p><strong>MAIS Pesquisas</strong> · Em breve</p>
			</div>
		</section>
	);
}
