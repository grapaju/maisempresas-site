import type { Route } from './+types/home';
import { seo, siteOriginFrom } from '@/lib/seo';
import {
	getSiteSettings,
	listClients,
	listPartners,
	listPress,
	listProofs,
	listSolutions,
	listVideos,
} from '@/lib/content.server';
import {
	DEFAULT_SETTINGS,
	heroImage,
	type SiteSettings,
	type SolutionRecord,
} from '@/data/site-defaults';
import { solutions as staticSolutions } from '@/data/solutions';
import { SUPPORT_PORTAL_URL, WHATSAPP_PHONE } from '@/data/support-config';
import { whatsappUrl } from '@/lib/contact-links';
import { Hero } from '@/components/home/hero';
import { StatsBand } from '@/components/home/stats-band';
import { ModelProject } from '@/components/home/model-project';
import { VideoBand } from '@/components/home/video-band';
import { Partners } from '@/components/home/partners';
import { Support } from '@/components/home/support';
import { NeedSelector } from '@/components/home/need-selector';
import { About } from '@/components/home/about';
import { Solutions } from '@/components/home/solutions';
import { Contact } from '@/components/home/contact';
import { Cases } from '@/components/home/cases';
import { Press } from '@/components/home/press';
import type { Client, Partner, PressItem, Proof, VideoItem } from '@/data/content-types';

export async function loader() {
	const [settings, solutions, proofs, clients, partners, press, videos] = await Promise.all([
		getSiteSettings<SiteSettings & { id: string }>().catch(() => null),
		listSolutions<SolutionRecord>().catch(() => [] as SolutionRecord[]),
		listProofs<Proof>().catch(() => [] as Proof[]),
		listClients<Client>().catch(() => [] as Client[]),
		listPartners<Partner>().catch(() => [] as Partner[]),
		listPress<PressItem>().catch(() => [] as PressItem[]),
		listVideos<VideoItem>().catch(() => [] as VideoItem[]),
	]);

	const fallbackSolutions = staticSolutions.map((s, i) => ({
		...s,
		slug: s.id,
		items: [...s.items],
		cta_text: 'Fale com a gente',
		cta_link: '/#contato',
		sort: i + 1,
	})) as SolutionRecord[];

	// O e-mail de contato não vai nos dados da página (evita coleta por robôs); o rodapé o recebe codificado.
	return { settings: settings ? { ...settings, contact_email: '' } : settings, solutions: solutions.length ? solutions : fallbackSolutions, proofs, clients, partners, press, videos };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	const s = (loaderData?.settings ?? null) as Partial<SiteSettings> | null;
	const origin = siteOriginFrom(matches);
	const phone = (s?.contact_phone ?? DEFAULT_SETTINGS.contact_phone).trim();

	return seo({ matches, location }, {
		title: s?.seo_title || DEFAULT_SETTINGS.seo_title,
		description: s?.seo_description || DEFAULT_SETTINGS.seo_description,
		image: s?.seo_image || heroImage,
		jsonLd: [
			{
				'@context': 'https://schema.org',
				'@type': 'WebSite',
				name: 'Mais Empresas',
				url: origin ? `${origin}/` : undefined,
				inLanguage: 'pt-BR',
			},
			{
				'@context': 'https://schema.org',
				'@type': 'Organization',
				name: 'Mais Empresas',
				url: origin ? `${origin}/` : undefined,
				logo: origin ? `${origin}/logos/logo-maisempresas-colorido.svg` : undefined,
				description: 'Soluções de tecnologia, conectividade e monitoramento veicular.',
				foundingDate: '2006',
				areaServed: 'BR',
				contactPoint: phone
					? [{ '@type': 'ContactPoint', contactType: 'customer service', telephone: phone, availableLanguage: 'pt-BR' }]
					: undefined,
			},
		],
	});
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
	const { settings, solutions, proofs, clients, partners, press, videos } = loaderData;
	const merged = { ...DEFAULT_SETTINGS, ...(settings ?? {}) } as SiteSettings;
	const s: SiteSettings = {
		...merged,
		stats: merged.stats?.length ? merged.stats : DEFAULT_SETTINGS.stats,
		model_figures: merged.model_figures?.length ? merged.model_figures : DEFAULT_SETTINGS.model_figures,
	};

	const whatsapp = s.whatsapp_url || whatsappUrl({ phone: WHATSAPP_PHONE });
	const clientArea = s.client_area_url || SUPPORT_PORTAL_URL;

	return (
		<main>
			<Hero settings={s} />
			<StatsBand stats={s.stats} />
			<NeedSelector />
			<About settings={s} />
			<Solutions solutions={solutions as SolutionRecord[]} />
			<ModelProject settings={s} />
			<Cases proofs={proofs} solutionNames={Object.fromEntries(solutions.map((x) => [x.id, x.name]))} />
			<Partners clients={clients} partners={partners} />
			<Press items={press} />
			<VideoBand video={videos[0]} />
			<Support clientAreaUrl={clientArea} whatsappUrl={whatsapp} phone={s.contact_phone} />
			<Contact solutions={solutions as SolutionRecord[]} whatsappUrl={whatsapp} />
		</main>
	);
}
