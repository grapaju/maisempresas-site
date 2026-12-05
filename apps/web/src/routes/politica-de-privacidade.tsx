import type { Route } from './+types/politica-de-privacidade';
import { seo } from '@/lib/seo';
import { POLICY_INTRO, POLICY_SECTIONS, POLICY_UPDATED, type PolicyItem } from '@/data/privacy-policy';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Política de Privacidade (LGPD) | Mais Empresas',
		description: 'Como a Mais Empresas trata dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (LGPD): finalidades, cookies, prazos e seus direitos.',
	});
}

const PENDING = /\[(?:CONFIRMAR|CLIENTE DEFINE)[^\]]*\]/;

/** Aplica **negrito** e destaca os campos pendentes de confirmação. */
function Inline({ text }: { text: string }) {
	return (
		<>
			{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
				part.startsWith('**') ? (
					<strong key={i}><Pending text={part.slice(2, -2)} /></strong>
				) : (
					<Pending key={i} text={part} />
				),
			)}
		</>
	);
}

function Pending({ text }: { text: string }) {
	return (
		<>
			{text.split(new RegExp(`(${PENDING.source})`, 'g')).map((part, i) =>
				PENDING.test(part) ? <mark className="policy-pending" key={i}>{part}</mark> : part,
			)}
		</>
	);
}

function Item({ item }: { item: PolicyItem }) {
	if (typeof item === 'string') return <p><Inline text={item} /></p>;

	if ('list' in item) {
		return (
			<ul>
				{item.list.map((li) => (
					<li key={li}><Inline text={li} /></li>
				))}
			</ul>
		);
	}

	return (
		<div className="policy-table" tabIndex={0} role="region" aria-label="Finalidades e bases legais">
			<table>
				<thead>
					<tr>
						{item.table.columns.map((c) => (
							<th key={c} scope="col">{c}</th>
						))}
					</tr>
				</thead>
				<tbody>
					{item.table.rows.map((row) => (
						<tr key={row[0]}>
							{row.map((cell) => (
								<td key={cell}>{cell}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export default function PrivacyPolicyPage() {
	return (
		<main className="policy-page">
			<section className="detail-hero section-rail">
				<a href="/" className="back-link">Voltar à página inicial</a>
				<p className="section-kicker">LGPD</p>
				<h1>Política de Privacidade</h1>
				<p className="detail-intro"><strong>Última atualização:</strong> <Pending text={POLICY_UPDATED} /></p>
			</section>

			<section className="section-rail sol-section tone-white">
				<div className="policy-body">
					<p className="policy-lead">{POLICY_INTRO}</p>
					{POLICY_SECTIONS.map((section) => (
						<section key={section.title}>
							<h2>{section.title}</h2>
							{section.items.map((item, i) => (
								<Item key={i} item={item} />
							))}
						</section>
					))}
				</div>
			</section>
		</main>
	);
}
