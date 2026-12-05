import { redirect } from 'react-router';
import type { Route } from './+types/solucao';
import { seo, siteOriginFrom } from '@/lib/seo';
import { solutionLogo } from '@/data/solutions';
import { LEGACY_SOLUTION_SLUGS, solutionPath } from '@/data/site-links';
import type { Proof } from '@/data/content-types';
import { getSolutionBySlug, listFaqs, listProofs } from '@/lib/content.server';
import { heroImage, type SolutionRecord } from '@/data/site-defaults';
import { SolutionPage } from '@/components/solucao/solution-page';

type FaqItem = { id: string; question: string; answer: string };

export async function loader({ params }: Route.LoaderArgs) {
	const current = LEGACY_SOLUTION_SLUGS[params.id];

	if (current) throw redirect(solutionPath(current), 301);

	const solution = await getSolutionBySlug<SolutionRecord>(params.id).catch(() => null);

	if (!solution) throw new Response('Solução não encontrada', { status: 404 });

	const [proofs, faqs] = await Promise.all([
		listProofs<Proof>({ solution: solution.id }).catch(() => [] as Proof[]),
		listFaqs<FaqItem>({ solution: solution.id }).catch(() => [] as FaqItem[]),
	]);

	return { solution, proofs, faqs };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const solution = (loaderData?.solution ?? null) as SolutionRecord | null;
	const faqs = (loaderData?.faqs ?? []) as FaqItem[];
	const origin = siteOriginFrom(matches);

	if (!solution) {
		return seo({ matches, location }, {
			title: 'Solução não encontrada',
			description: 'Conheça as soluções do Mais Empresas.',
			noindex: true,
		});
	}

	const pageUrl = origin ? `${origin}/solucoes/${solution.slug}` : undefined;

	return seo({ matches, location }, {
		title: solution.seo_title || `${solution.name} | Mais Empresas`,
		description: solution.seo_description || solution.description,
		image: solutionLogo(solution.slug, solution.logo) || heroImage,
		jsonLd: [
			{
				'@context': 'https://schema.org',
				'@type': 'Service',
				name: solution.name,
				description: solution.description,
				url: pageUrl,
				areaServed: 'BR',
				provider: { '@type': 'Organization', name: 'Mais Empresas', url: origin ? `${origin}/` : undefined },
			},
			...(origin
				? [{
						'@context': 'https://schema.org',
						'@type': 'BreadcrumbList',
						itemListElement: [
							{ '@type': 'ListItem', position: 1, name: 'Início', item: `${origin}/` },
							{ '@type': 'ListItem', position: 2, name: solution.name, item: pageUrl },
						],
					}]
				: []),
			...(faqs.length
				? [{
						'@context': 'https://schema.org',
						'@type': 'FAQPage',
						mainEntity: faqs.map((f) => ({
							'@type': 'Question',
							name: f.question,
							acceptedAnswer: { '@type': 'Answer', text: f.answer },
						})),
					}]
				: []),
		],
	});
}

export default function SolutionRoute({ loaderData }: Route.ComponentProps) {
	return (
		<SolutionPage
			solution={loaderData.solution}
			proofs={loaderData.proofs}
			faqs={loaderData.faqs}
		/>
	);
}
