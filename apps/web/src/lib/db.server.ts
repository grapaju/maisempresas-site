/**
 * PostgreSQL access: the connection pool, the schema (created on first use,
 * idempotent) and the seed content. Needs `DATABASE_URL` in the environment.
 */
import { createHash, randomBytes } from 'node:crypto';
import pg from 'pg';
import { hashPassword } from '@/lib/auth.server';
import { BLOCK_DEFAULTS } from '@/data/site-defaults';

const ADMIN_EMAIL = 'grapaju@gmail.com';
const HERO = '/img/og-home.jpg';

let pool: pg.Pool | undefined;

export const db = (): pg.Pool => {
	if (!pool) {
		if (!process.env.DATABASE_URL) {
			throw new Error('DATABASE_URL is not set');
		}

		pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
	}

	return pool;
};

export const newId = (): string => randomBytes(8).toString('hex').slice(0, 15);

const seedId = (key: string): string => createHash('sha256').update(key).digest('hex').slice(0, 15);

/** O id da solução GuIAr foi criado quando o slug ainda era "guias"; o id não muda com o slug. */
const solutionSeedId = (slug: string): string => seedId(`solutions:${slug === 'guiar' ? 'guias' : slug}`);

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
	id text PRIMARY KEY,
	email text NOT NULL UNIQUE,
	password_hash text NOT NULL,
	name text NOT NULL DEFAULT '',
	role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS site_settings (
	id text PRIMARY KEY,
	hero_eyebrow text NOT NULL DEFAULT '',
	hero_title text NOT NULL DEFAULT '',
	hero_title_em text NOT NULL DEFAULT '',
	hero_subtitle text NOT NULL DEFAULT '',
	hero_cta text NOT NULL DEFAULT '',
	hero_image text NOT NULL DEFAULT '',
	hero_image_alt text NOT NULL DEFAULT '',
	hero_caption_title text NOT NULL DEFAULT '',
	hero_caption_em text NOT NULL DEFAULT '',
	about_lead text NOT NULL DEFAULT '',
	about_body jsonb NOT NULL DEFAULT '[]',
	about_link text NOT NULL DEFAULT '',
	purpose_line text NOT NULL DEFAULT '',
	purpose_strong text NOT NULL DEFAULT '',
	audiences_title text NOT NULL DEFAULT '',
	audiences_title_em text NOT NULL DEFAULT '',
	audiences_intro text NOT NULL DEFAULT '',
	audiences jsonb NOT NULL DEFAULT '[]',
	footer_tagline_1 text NOT NULL DEFAULT '',
	footer_tagline_2 text NOT NULL DEFAULT '',
	seo_title text NOT NULL DEFAULT '',
	seo_description text NOT NULL DEFAULT '',
	seo_image text NOT NULL DEFAULT '',
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS solutions (
	id text PRIMARY KEY,
	slug text NOT NULL UNIQUE,
	number text NOT NULL DEFAULT '',
	name text NOT NULL,
	logo text NOT NULL DEFAULT '',
	tagline text NOT NULL DEFAULT '',
	description text NOT NULL DEFAULT '',
	items jsonb NOT NULL DEFAULT '[]',
	detail text NOT NULL DEFAULT '',
	cta_text text NOT NULL DEFAULT '',
	cta_link text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS experience_proofs (
	id text PRIMARY KEY,
	title text NOT NULL,
	description text NOT NULL DEFAULT '',
	image text NOT NULL DEFAULT '',
	solution text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	is_example boolean NOT NULL DEFAULT false,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS faqs (
	id text PRIMARY KEY,
	question text NOT NULL,
	answer text NOT NULL,
	solution text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	is_example boolean NOT NULL DEFAULT false,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS metrics_events (
	id text PRIMARY KEY,
	type text NOT NULL DEFAULT '',
	path text NOT NULL DEFAULT '',
	solution text NOT NULL DEFAULT '',
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contacts (
	id text PRIMARY KEY,
	name text NOT NULL,
	company text NOT NULL,
	email text NOT NULL,
	phone text NOT NULL DEFAULT '',
	solution text NOT NULL,
	message text NOT NULL,
	consent boolean NOT NULL,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
`;

const literal = (value: unknown): string => `'${(typeof value === 'string' ? value : JSON.stringify(value)).replace(/'/g, "''")}'`;

/** Colunas adicionadas depois da primeira versão; o DEFAULT preenche também os registros já existentes. */
const MIGRATIONS = `
ALTER TABLE site_settings
	ADD COLUMN IF NOT EXISTS hero_title_end text NOT NULL DEFAULT ${literal(', seguro e sustentável.')},
	ADD COLUMN IF NOT EXISTS stats jsonb NOT NULL DEFAULT ${literal(BLOCK_DEFAULTS.stats)},
	ADD COLUMN IF NOT EXISTS model_title text NOT NULL DEFAULT ${literal(BLOCK_DEFAULTS.model_title)},
	ADD COLUMN IF NOT EXISTS model_text text NOT NULL DEFAULT ${literal(BLOCK_DEFAULTS.model_text)},
	ADD COLUMN IF NOT EXISTS model_figures jsonb NOT NULL DEFAULT ${literal(BLOCK_DEFAULTS.model_figures)},
	ADD COLUMN IF NOT EXISTS video_embed_url text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS client_area_url text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS whatsapp_url text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS model_image text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS partner_logos jsonb NOT NULL DEFAULT '[]',
	ADD COLUMN IF NOT EXISTS google_site_verification text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS ga_measurement_id text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS gtm_container_id text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS contact_email text NOT NULL DEFAULT 'contato@maisempresas.net',
	ADD COLUMN IF NOT EXISTS contact_phone text NOT NULL DEFAULT '44 99102-9009';
ALTER TABLE solutions
	ADD COLUMN IF NOT EXISTS seo_title text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS seo_description text NOT NULL DEFAULT '';
ALTER TABLE metrics_events
	ADD COLUMN IF NOT EXISTS label text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS session_id text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS referrer text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS utm_source text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS utm_medium text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS utm_campaign text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS device text NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS metrics_events_created_idx ON metrics_events (created);
CREATE TABLE IF NOT EXISTS app_flags (key text PRIMARY KEY, created timestamptz NOT NULL DEFAULT now());
ALTER TABLE experience_proofs
	ADD COLUMN IF NOT EXISTS client text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS segment text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS highlight text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS quote text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS quote_author text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS quote_role text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS quote_short text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS slug text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS challenge text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS approach text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS result text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS metrics jsonb NOT NULL DEFAULT '[]',
	ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
ALTER TABLE contacts
	ADD COLUMN IF NOT EXISTS consent_text text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS consent_at timestamptz;
CREATE TABLE IF NOT EXISTS clients (
	id text PRIMARY KEY,
	name text NOT NULL,
	logo text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS partners (
	id text PRIMARY KEY,
	name text NOT NULL,
	logo text NOT NULL DEFAULT '',
	kind text NOT NULL DEFAULT 'parceiro',
	link text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS press (
	id text PRIMARY KEY,
	outlet text NOT NULL,
	title text NOT NULL,
	url text NOT NULL DEFAULT '',
	image text NOT NULL DEFAULT '',
	published_at text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS videos (
	id text PRIMARY KEY,
	title text NOT NULL,
	url text NOT NULL DEFAULT '',
	sort integer NOT NULL DEFAULT 0,
	created timestamptz NOT NULL DEFAULT now(),
	updated timestamptz NOT NULL DEFAULT now()
);
`;

const settingsSeed = {
	hero_eyebrow: 'Desde 2006 · Atuação em todo o Brasil',
	hero_title: 'Redes de fibra, Wi-Fi e',
	hero_title_em: 'monitoramento',
	hero_title_end: '',
	hero_subtitle: 'Projetamos e implantamos redes de fibra óptica, Wi-Fi gerenciado e sistemas de monitoramento para condomínios, empresas, espaços públicos e frotas.',
	hero_cta: 'Conheça as soluções',
	hero_image: HERO,
	hero_image_alt: 'Cidade conectada por redes de tecnologia e fibra óptica',
	hero_caption_title: 'O futuro se constrói',
	hero_caption_em: 'mais conexão.',
	about_lead:
		'Projetamos, executamos e promovemos a inovação e a integração de telecomunicações, segurança e telemetria.',
	about_body: [
		'Fundada em 2006 e com atuação em todo o Brasil, a Mais Empresas reúne soluções integradas, equipamentos de qualidade e projetos e instalações executados por profissionais treinados e certificados.',
		'Nosso propósito é transformar vidas, possibilitando acesso à informação, comunicação, segurança e medições em tempo real.',
	],
	about_link: 'Conheça o que podemos fazer juntos',
	purpose_line: 'Por um mundo mais conectado,',
	purpose_strong: 'seguro e sustentável.',
	audiences_title: 'Tecnologia pensada para',
	audiences_title_em: 'cada realidade.',
	audiences_intro:
		'De pequenas e médias empresas a grandes corporações, conectamos necessidades a soluções integradas.',
	audiences: [
		{ strong: 'Empreendimentos e condomínios', span: 'Infraestrutura, conectividade e segurança para espaços compartilhados.' },
		{ strong: 'Empresas e centros empresariais', span: 'Comunicação e tecnologia para apoiar o dia a dia das operações.' },
		{ strong: 'Hotéis, shoppings e espaços de circulação', span: 'Conexão para ambientes que recebem pessoas.' },
		{ strong: 'Frotas e operações de transporte', span: 'Mais visibilidade para o acompanhamento de veículos.' },
	],
	footer_tagline_1: 'Um mundo mais conectado, seguro e sustentável.',
	footer_tagline_2: '',
	seo_title: 'Mais Empresas | Telecomunicações, segurança e telemetria',
	seo_description:
		'Projetamos e instalamos redes de fibra óptica, Wi-Fi, câmeras e monitoramento de frotas. Atuação em todo o Brasil desde 2006.',
	seo_image: HERO,
};

const solutionSeeds = [
	{
		slug: 'tecnologia',
		number: '01',
		name: 'MAIS Tecnologia',
		logo: '/logos/logo-tecnologia-colorido.svg',
		tagline: 'A base para um mundo conectado.',
		description: 'Infraestrutura de telecomunicações e segurança integrada para ambientes mais conectados e protegidos.',
		items: [
			'InCo — FTTH/GPON e arquitetura híbrida XGS-PON',
			'CFTV e videomonitoramento',
			'Controle de acesso',
			'Proteção perimetral',
			'MAIS IoT',
		],
		detail:
			'A solução InCo reúne telecomunicações, CFTV e serviços na mesma fibra. Integre redes, sistemas de vídeo, controle de acesso e dispositivos IoT conforme as necessidades da sua operação.',
		cta_text: 'Converse com a equipe de tecnologia',
		cta_link: '/#contato',
		sort: 1,
	},
	{
		slug: 'wifi',
		number: '02',
		name: 'MAIS Wi-Fi',
		logo: '/logos/logo-wifi-colorido.svg',
		tagline: 'Conexões que aproximam marcas e pessoas.',
		description: 'Wi-Fi gratuito e gerenciado, com marketing embarcado e atenção à privacidade em cada conexão.',
		items: ['Wi-Fi gratuito e gerenciado', 'Marketing embarcado', 'Relacionamento com o público', 'Conformidade com a LGPD'],
		detail:
			'Transforme o acesso à internet em um ponto de relacionamento com seu público. Uma solução que une gestão de Wi-Fi, comunicação da marca e práticas alinhadas à LGPD.',
		cta_text: 'Converse com a equipe de Wi-Fi',
		cta_link: '/#contato',
		sort: 2,
	},
	{
		slug: 'guiar',
		number: '03',
		name: 'MAIS GuIAr',
		logo: '/logos/logo-guiar.jpg',
		tagline: 'Mais inteligência em cada trajeto.',
		description: 'Monitoramento veicular que combina MDVR e análise de vídeo por inteligência artificial.',
		items: ['Monitoramento veicular', 'Gravação embarcada com MDVR', 'Análise de vídeo por IA', 'Visibilidade da operação'],
		detail:
			'Amplie a visão sobre a operação veicular com imagens embarcadas e análise inteligente de vídeo. Tecnologia para apoiar decisões e o acompanhamento dos trajetos.',
		cta_text: 'Converse com a equipe de GuIAr',
		cta_link: '/#contato',
		sort: 3,
	},
];

/** Perguntas dos documentos de aprovação; o terceiro item marca as que ainda dependem de confirmação (ficam como rascunho). */
const faqSeeds: { slug: string; items: [string, string, boolean?][] }[] = [
	{
		slug: 'tecnologia',
		items: [
			['O que é a InCo?', 'É a solução completa da MAIS Tecnologia: uma única infraestrutura de fibra óptica que integra internet, voz, TV, câmeras, controle de acesso e telemetria.'],
			['A InCo substitui o provedor de internet?', 'Não. A InCo é a infraestrutura. Diferentes operadoras podem usá-la para oferecer seus serviços aos moradores.'],
			['Em que momento devo contratar?', 'O ideal é na fase de projeto, pois a infraestrutura é planejada junto com a obra.'],
			['Vocês atendem fora de Maringá?', 'Sim, atuamos em todo o Brasil.'],
			['Como solicito uma proposta?', 'Preencha o formulário ou fale conosco pelo WhatsApp. Nossa equipe retorna para entender o seu projeto.'],
		],
	},
	{
		slug: 'wifi',
		items: [
			['O Wi-Fi da MAIS é gratuito para o público?', 'Sim. O acesso nos locais atendidos é gratuito para quem se conecta.'],
			['A solução está em conformidade com a LGPD?', 'O serviço é desenvolvido respeitando as diretrizes da Lei Geral de Proteção de Dados.'],
			['Quem paga pelo Wi-Fi gratuito?', 'Resposta a confirmar com o cliente: o modelo pode ser o local, patrocinadores ou anunciantes.', true],
			['Quais dados são solicitados para acessar a rede?', 'Resposta a definir com o cliente, com base no fluxo real de acesso e no aviso de privacidade validado.', true],
			['Atendem cidades fora do Paraná?', 'Sim, atuamos em todo o Brasil.'],
			['Como solicito uma proposta?', 'Preencha o formulário ou fale conosco pelo WhatsApp.'],
		],
	},
	{
		slug: 'guiar',
		items: [
			['O que é um gravador MDVR?', 'É um gravador de vídeo feito para veículos. Ele registra as imagens das câmeras em SD Card e/ou disco rígido, com GPS e conexão para acesso remoto.'],
			['Como funciona a análise de vídeo por IA?', 'Resposta a definir com o cliente: o que o sistema detecta e como o alerta chega ao gestor.', true],
			['Posso ver as imagens em tempo real?', 'Sim, nos modelos com 3G/4G (MV03, MV04, MV05 e MV06).'],
			['Quais veículos são atendidos?', 'Ônibus, carros, caminhões, embarcações e máquinas.'],
			['Como solicito uma proposta?', 'Preencha o formulário ou fale conosco pelo WhatsApp.'],
		],
	},
];
// Perguntas gerais da primeira versão: agora cada solução tem as suas.
const LEGACY_FAQ_KEYS = ['faqs:solutions', 'faqs:proposal', 'faqs:regions'];

/** Títulos, subtítulos e SEO das páginas de solução, conforme os documentos de aprovação. */
const solutionTexts = [
	{
		slug: 'tecnologia',
		tagline: 'A base para um mundo conectado.',
		description: 'Infraestrutura de telecomunicações e segurança integrada para ambientes mais conectados e protegidos.',
		seoTitle: 'MAIS Tecnologia | InCo: rede de fibra, CFTV e controle de acesso',
		seoDescription: 'Infraestrutura de telecomunicações e segurança integrada para condomínios, construtoras e empresas: fibra óptica, CFTV, controle de acesso e telemetria.',
	},
	{
		slug: 'wifi',
		tagline: 'Wi-Fi que conecta pessoas e valoriza marcas.',
		description: 'Wi-Fi gratuito e gerenciado, com marketing embarcado e atenção à privacidade em cada conexão.',
		seoTitle: 'MAIS Wi-Fi | Wi-Fi gratuito e gerenciado com marketing embarcado',
		seoDescription: 'Wi-Fi gratuito e gerenciado para espaços públicos e privados, com comunicação da marca e conformidade com a LGPD.',
	},
	{
		slug: 'guiar',
		tagline: 'Mais inteligência em cada trajeto.',
		description: 'Monitoramento veicular que combina gravador embarcado (MDVR) e análise de vídeo por inteligência artificial.',
		seoTitle: 'MAIS GuIAr | Monitoramento veicular com MDVR e análise de vídeo por IA',
		seoDescription: 'Gravadores veiculares MDVR, GPS, câmeras e análise de vídeo com inteligência artificial para ônibus, caminhões e frotas. Atuação em todo o Brasil.',
	},
];
const seed = async (pool: pg.Pool) => {
	const settings = { id: seedId('site_settings:default'), ...settingsSeed };
	const settingKeys = Object.keys(settings);

	await pool.query(
		`INSERT INTO site_settings (${settingKeys.join(', ')})
		 SELECT ${settingKeys.map((_, i) => `$${i + 1}`).join(', ')}
		 WHERE NOT EXISTS (SELECT 1 FROM site_settings)`,
		Object.values(settings).map((value) => (typeof value === 'object' ? JSON.stringify(value) : value)),
	);

	await pool.query(`UPDATE solutions SET slug = 'guiar', updated = now() WHERE slug = 'guias'`);

	for (const s of solutionSeeds) {
		await pool.query(
			`INSERT INTO solutions (id, slug, number, name, logo, tagline, description, items, detail, cta_text, cta_link, sort)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT DO NOTHING`,
			[solutionSeedId(s.slug), s.slug, s.number, s.name, s.logo, s.tagline, s.description,
				JSON.stringify(s.items), s.detail, s.cta_text, s.cta_link, s.sort],
		);
	}

	const faqsSeeded = await pool.query(`SELECT 1 FROM app_flags WHERE key = 'faqs_docs_v1'`);

	if (!faqsSeeded.rowCount) {
		const oldIds = [
			...LEGACY_FAQ_KEYS,
			...faqSeeds.flatMap((group) => [0, 1, 2].map((index) => `faqs:${group.slug}:${index}`)),
		].map(seedId);

		await pool.query('DELETE FROM faqs WHERE id = ANY($1)', [oldIds]);

		for (const group of faqSeeds) {
			for (const [index, [question, answer, draft]] of group.items.entries()) {
				await pool.query(
					`INSERT INTO faqs (id, question, answer, solution, sort, is_example) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
					[seedId(`faqs2:${group.slug}:${index}`), question, answer, solutionSeedId(group.slug), index + 1, Boolean(draft)],
				);
			}
		}

		await pool.query(`INSERT INTO app_flags (key) VALUES ('faqs_docs_v1') ON CONFLICT DO NOTHING`);
	}

	const solutionsSeeded = await pool.query(`SELECT 1 FROM app_flags WHERE key = 'solutions_docs_v1'`);

	if (!solutionsSeeded.rowCount) {
		for (const s of solutionTexts) {
			await pool.query(
				`UPDATE solutions SET tagline = $1, description = $2, seo_title = $3, seo_description = $4, updated = now() WHERE slug = $5`,
				[s.tagline, s.description, s.seoTitle, s.seoDescription, s.slug],
			);
		}

		await pool.query(`INSERT INTO app_flags (key) VALUES ('solutions_docs_v1') ON CONFLICT DO NOTHING`);
	}

	// Correções da homologação: aplicadas uma única vez, também sobre bancos já preenchidos.
	const fixesApplied = await pool.query(`SELECT 1 FROM app_flags WHERE key = 'homologacao_v1'`);

	if (!fixesApplied.rowCount) {
		await pool.query(
			`UPDATE site_settings SET
				stats = $1::jsonb,
				model_figures = $2::jsonb,
				about_body = replace(about_body::text, 'Fundado em 2006', 'Fundada em 2006')::jsonb,
				seo_image = CASE WHEN seo_image LIKE '%hostinger.com%' THEN $3 ELSE seo_image END,
				hero_image = CASE WHEN hero_image LIKE '%hostinger.com%' THEN $3 ELSE hero_image END,
				updated = now()`,
			[JSON.stringify(BLOCK_DEFAULTS.stats), JSON.stringify(BLOCK_DEFAULTS.model_figures), HERO],
		);

		for (const [slug, logo] of [
			['tecnologia', '/logos/logo-tecnologia-colorido.svg'],
			['wifi', '/logos/logo-wifi-colorido.svg'],
			['guiar', '/logos/logo-guiar.jpg'],
		]) {
			await pool.query(`UPDATE solutions SET logo = $2, updated = now() WHERE slug = $1 AND logo LIKE '%hostinger.com%'`, [slug, logo]);
		}

		await pool.query(
			`UPDATE experience_proofs
			 SET metrics = (SELECT COALESCE(jsonb_agg(m), '[]'::jsonb) FROM jsonb_array_elements(metrics) m WHERE m->>'label' NOT ILIKE '%hotspot%'),
				 updated = now()
			 WHERE slug = 'jardins-de-monet'`,
		);

		// Logos que estavam sem nome. Os demais "Parceiro N" continuam aguardando a lista de nomes.
		for (const [oldName, name, kind] of [
			['Parceiro 13', 'CREA-PR', 'certificacao'],
			['Parceiro 16', 'Anatel', 'certificacao'],
			['Parceiro 14', 'Polícia Civil do Paraná', 'parceiro'],
			['Parceiro 15', 'Exército Brasileiro', 'parceiro'],
		]) {
			await pool.query(`UPDATE partners SET name = $2, kind = $3, updated = now() WHERE name = $1`, [oldName, name, kind]);
		}

		await pool.query(`INSERT INTO app_flags (key) VALUES ('homologacao_v1') ON CONFLICT DO NOTHING`);
	}

	const adminPassword = process.env.ADMIN_PASSWORD;

	if (adminPassword) {
		await pool.query(
			`INSERT INTO users (id, email, password_hash, name, role) VALUES ($1, $2, $3, 'Administrador', 'admin')
			 ON CONFLICT (email) DO NOTHING`,
			[seedId(`users:${ADMIN_EMAIL}`), ADMIN_EMAIL, await hashPassword(adminPassword)],
		);
	}
};

let ready: Promise<void> | undefined;

/** Creates the schema and seed content once per process; await it before the first query. */
export const ensureDatabase = (): Promise<void> => {
	ready ??= (async () => {
		const pool = db();

		await pool.query(SCHEMA);
		await pool.query(MIGRATIONS);
		await seed(pool);
	})().catch((error) => {
		ready = undefined;
		throw error;
	});

	return ready;
};
