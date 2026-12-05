import { VISIBLE_STATS } from '@/data/stats-config';

export type Audience = { strong: string; span: string };

export type Figure = { value: string; label: string };

export type SiteSettings = {
	model_image: string;
	google_site_verification: string;
	ga_measurement_id: string;
	gtm_container_id: string;
	contact_email: string;
	contact_phone: string;
	stats: Figure[];
	model_title: string;
	model_text: string;
	model_figures: Figure[];
	client_area_url: string;
	whatsapp_url: string;
	hero_eyebrow: string;
	hero_title: string;
	hero_title_em: string;
	hero_title_end: string;
	hero_subtitle: string;
	hero_cta: string;
	hero_image: string;
	hero_image_alt: string;
	hero_caption_title: string;
	hero_caption_em: string;
	about_lead: string;
	about_body: string[];
	about_link: string;
	purpose_line: string;
	purpose_strong: string;
	audiences_title: string;
	audiences_title_em: string;
	audiences_intro: string;
	audiences: Audience[];
	footer_tagline_1: string;
	footer_tagline_2: string;
	seo_title: string;
	seo_description: string;
	seo_image: string;
};

export type SolutionRecord = {
	id: string;
	slug: string;
	number: string;
	name: string;
	logo: string;
	tagline: string;
	description: string;
	items: string[];
	detail: string;
	cta_text: string;
	cta_link: string;
	sort: number;
	seo_title?: string;
	seo_description?: string;
};

export const heroImage = '/img/og-home.jpg';

/** Valores iniciais dos blocos de números, projeto modelo, vídeo e links de atendimento. */
export const BLOCK_DEFAULTS = {
	stats: VISIBLE_STATS,
	model_title: 'Jardins de Monet Thermas Residence',
	model_text:
		'Em Maringá (PR), uma rede única de telecomunicações e segurança para um empreendimento de 858 lotes.',
	model_figures: [
		{ value: '858', label: 'lotes' },
		{ value: '2', label: 'clubes' },
		// TODO(confirmar): "100 pontos de segurança" (se for contagem de câmeras, deve sair).
		{ value: '100', label: 'pontos de segurança' },
		// TODO(confirmar): "50 hotspots Wi-Fi" oculto; o plano prevê a retirada de APs do Monet.
	] as Figure[],
	client_area_url: '',
	whatsapp_url: '',
	model_image: '',
	google_site_verification: '',
	ga_measurement_id: '',
	gtm_container_id: '',
	contact_email: 'contato@maisempresas.net',
	contact_phone: '44 99102-9009',
};

export const DEFAULT_SETTINGS: SiteSettings = {
	...BLOCK_DEFAULTS,
	hero_eyebrow: 'Desde 2006 · Atuação em todo o Brasil',
	hero_title: 'Redes de fibra, Wi-Fi e',
	hero_title_em: 'monitoramento',
	hero_title_end: '',
	hero_subtitle:
		'Projetamos e implantamos redes de fibra óptica, Wi-Fi gerenciado e sistemas de monitoramento para condomínios, empresas, espaços públicos e frotas.',
	hero_cta: 'Conheça as soluções',
	hero_image: heroImage,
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
	seo_image: heroImage,
};
