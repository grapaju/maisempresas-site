import { useEffect, useState } from 'react';
import pb, { type MetricsSummary } from '@/lib/api-client';
import { Eye, Mail, MousePointerClick, Users } from 'lucide-react';

type Contact = {
	id: string;
	name: string;
	company: string;
	email: string;
	solution: string;
	created: string;
};

const PERIODS = [
	{ days: 7, label: 'Últimos 7 dias' },
	{ days: 30, label: 'Últimos 30 dias' },
	{ days: 90, label: 'Últimos 90 dias' },
];

const EVENT_NAMES: Record<string, string> = {
	cta_click: 'Cliques em botões',
	whatsapp_click: 'Cliques no WhatsApp',
	phone_click: 'Cliques no telefone',
	email_click: 'Cliques no e-mail',
	contact_submit: 'Formulários enviados',
	video_play: 'Vídeo iniciado',
};

const Bars = ({ rows }: { rows: { name: string; value: number }[] }) => {
	const max = Math.max(1, ...rows.map((r) => r.value));

	return (
		<ul className="bar-list">
			{rows.map((r) => (
				<li key={r.name}>
					<span className="bar-name">{r.name}</span>
					<span className="bar-track">
						<span style={{ width: `${(r.value / max) * 100}%` }} />
					</span>
					<strong>{r.value}</strong>
				</li>
			))}
		</ul>
	);
};

export function Dashboard() {
	const [days, setDays] = useState(30);
	const [data, setData] = useState<MetricsSummary | null>(null);
	const [contacts, setContacts] = useState<Contact[]>([]);
	const [error, setError] = useState(false);

	useEffect(() => {
		setData(null);
		pb.metricsSummary(days)
			.then(setData)
			.catch(() => setError(true));
	}, [days]);

	useEffect(() => {
		pb.collection('contacts')
			.getFullList({ sort: '-created' })
			.then((c) => setContacts(c as Contact[]))
			.catch(() => {});
	}, []);

	if (error) return <p className="admin-loading">Não foi possível carregar as métricas.</p>;
	if (!data) return <p className="admin-loading">Carregando métricas…</p>;

	const conversion = data.visitors > 0 ? ((data.contacts / data.visitors) * 100).toFixed(1).replace('.', ',') : '0';
	const peak = Math.max(1, ...data.daily.map((d) => d.views));
	const clicks = data.events.filter((e) => e.type !== 'contact_submit');
	const hasData = data.views > 0;

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Painel</h1>
				<p>Acompanhamento das visitas e dos contatos do site.</p>
			</header>

			<label className="period-select">
				Período
				<select value={days} onChange={(e) => setDays(Number(e.target.value))}>
					{PERIODS.map((p) => (
						<option key={p.days} value={p.days}>
							{p.label}
						</option>
					))}
				</select>
			</label>

			<div className="metric-cards metric-cards-4">
				<div className="metric-card">
					<Eye size={20} />
					<div>
						<strong>{data.views}</strong>
						<span>Visualizações de página</span>
					</div>
				</div>
				<div className="metric-card">
					<Users size={20} />
					<div>
						<strong>{data.visitors}</strong>
						<span>Visitantes (sessões)</span>
					</div>
				</div>
				<div className="metric-card">
					<Mail size={20} />
					<div>
						<strong>{data.contacts}</strong>
						<span>Solicitações de contato</span>
					</div>
				</div>
				<div className="metric-card">
					<MousePointerClick size={20} />
					<div>
						<strong>{conversion}%</strong>
						<span>Visitantes que pediram contato</span>
					</div>
				</div>
			</div>

			<section className="metric-block">
				<h2>Visualizações por dia</h2>
				{hasData ? (
					<div className="day-chart" role="img" aria-label="Gráfico de visualizações por dia">
						{data.daily.map((d) => (
							<span
								key={d.day}
								className="day-bar"
								style={{ height: `${Math.max(2, (d.views / peak) * 100)}%` }}
								title={`${d.day.split('-').reverse().join('/')}: ${d.views}`}
							/>
						))}
					</div>
				) : (
					<p className="admin-empty">
						Sem dados no período. As métricas são registradas após o consentimento de cookies de análise dos visitantes.
					</p>
				)}
			</section>

			<div className="metric-grid">
				<section className="metric-block">
					<h2>Páginas mais visitadas</h2>
					{data.pages.length === 0 ? (
						<p className="admin-empty">Sem dados no período.</p>
					) : (
						<Bars rows={data.pages.map((p) => ({ name: p.path || '/', value: p.views }))} />
					)}
				</section>

				<section className="metric-block">
					<h2>De onde vêm os visitantes</h2>
					{data.sources.length === 0 ? (
						<p className="admin-empty">Sem dados no período.</p>
					) : (
						<Bars rows={data.sources.map((s) => ({ name: s.source, value: s.visitors }))} />
					)}
				</section>

				<section className="metric-block">
					<h2>Aparelhos</h2>
					{data.devices.length === 0 ? (
						<p className="admin-empty">Sem dados no período.</p>
					) : (
						<Bars rows={data.devices.map((d) => ({ name: d.device, value: d.visitors }))} />
					)}
				</section>

				<section className="metric-block">
					<h2>Ações dos visitantes</h2>
					{clicks.length === 0 ? (
						<p className="admin-empty">Nenhum clique registrado no período.</p>
					) : (
						<Bars
							rows={clicks.map((e) => ({
								name: `${EVENT_NAMES[e.type] ?? e.type}${e.label ? ` — ${e.label}` : ''}`,
								value: e.total,
							}))}
						/>
					)}
				</section>

				<section className="metric-block">
					<h2>Contatos por solução</h2>
					{data.contactsBySolution.length === 0 ? (
						<p className="admin-empty">Nenhuma solicitação no período.</p>
					) : (
						<Bars rows={data.contactsBySolution.map((c) => ({ name: c.solution, value: c.total }))} />
					)}
				</section>

				<section className="metric-block">
					<h2>Solicitações recentes</h2>
					{contacts.length === 0 ? (
						<p className="admin-empty">Nenhuma solicitação recebida.</p>
					) : (
						<ul className="contact-list">
							{contacts.slice(0, 6).map((c) => (
								<li key={c.id}>
									<div>
										<strong>{c.name}</strong>
										<span>{c.company}</span>
									</div>
									<div className="contact-meta">
										<span>{c.solution}</span>
										<a href={`mailto:${c.email}`}>{c.email}</a>
									</div>
								</li>
							))}
						</ul>
					)}
				</section>
			</div>

			<p className="admin-note">
				As visitas são medidas de forma anônima e só depois que o visitante aceita os cookies de análise; por isso os
				números podem ser menores que o tráfego real. Para ver como o site aparece no Google, cadastre o site no Google
				Search Console e envie o endereço /sitemap.xml.
			</p>
		</div>
	);
}
