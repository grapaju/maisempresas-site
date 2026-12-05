import { useState } from 'react';
import type { Route } from './+types/cases';
import { seo } from '@/lib/seo';
import { listClients, listPartners, listProofs, listSolutions } from '@/lib/content.server';
import { CaseCard } from '@/components/case-card';
import { Partners } from '@/components/home/partners';
import type { Client, Partner, Proof } from '@/data/content-types';
import type { SolutionRecord } from '@/data/site-defaults';

export async function loader() {
	const [proofs, solutions, clients, partners] = await Promise.all([
		listProofs<Proof>().catch(() => [] as Proof[]),
		listSolutions<SolutionRecord>().catch(() => [] as SolutionRecord[]),
		listClients<Client>().catch(() => [] as Client[]),
		listPartners<Partner>().catch(() => [] as Partner[]),
	]);

	return {
		proofs,
		clients,
		partners,
		solutions: solutions.map((s) => ({ id: s.id, name: s.name })),
	};
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Cases | Projetos de rede, segurança, Wi-Fi e frotas | Mais Empresas',
		description:
			'Conheça projetos reais da Mais Empresas: condomínios e empreendimentos, transporte público, Wi-Fi em locais de grande circulação e segurança para empresas.',
	});
}

export default function CasesPage({ loaderData }: Route.ComponentProps) {
	const { proofs, clients, partners, solutions } = loaderData;
	const solutionNames = Object.fromEntries(solutions.map((s) => [s.id, s.name]));
	const withCases = solutions.filter((s) => proofs.some((p) => p.solution === s.id));
	const [filter, setFilter] = useState('');
	const visible = filter ? proofs.filter((p) => p.solution === filter) : proofs;

	return (
		<main>
			<section className="detail-hero section-rail">
				<a href="/#cases" className="back-link">Voltar à página inicial</a>
				<h1>Projetos que comprovam.</h1>
				<p className="detail-intro">Resultados reais em empreendimentos, empresas, frotas e espaços públicos.</p>
			</section>
			<section className="cases section-rail">
				{withCases.length > 1 && (
					<div className="filter-row" role="group" aria-label="Filtrar por empresa do grupo">
						<button className={filter === '' ? 'active' : ''} onClick={() => setFilter('')}>Todos</button>
						{withCases.map((s) => (
							<button key={s.id} className={filter === s.id ? 'active' : ''} onClick={() => setFilter(s.id)}>
								{s.name}
							</button>
						))}
					</div>
				)}
				<div className="cases-grid">
					{visible.map((p) => (
						<CaseCard key={p.id} proof={p} solutionName={solutionNames[p.solution]} />
					))}
				</div>
				{visible.length === 0 && <p className="admin-empty">Em breve, mais cases por aqui.</p>}
			</section>
			<Partners clients={clients} partners={partners} all />
			<section className="detail-cta section-rail">
				<div>
					<h2>Seu projeto pode ser o próximo.</h2>
				</div>
				<a className="button primary" href="/#contato">Falar com um especialista</a>
			</section>
		</main>
	);
}
