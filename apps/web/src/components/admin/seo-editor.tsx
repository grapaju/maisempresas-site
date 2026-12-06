import { Save } from 'lucide-react';
import type { SiteSettings } from '@/data/site-defaults';
import { MediaField } from '@/components/admin/media-field';
import { counter, Field, useSiteSettings } from '@/components/admin/settings-form';

const KEYS: (keyof SiteSettings)[] = [
	'seo_title', 'seo_description', 'seo_image', 'google_site_verification', 'ga_measurement_id', 'gtm_container_id',
];

export function SeoEditor() {
	const { form, set, saving, msg, save } = useSiteSettings();
	const field = (label: string, name: keyof SiteSettings, opts: { textarea?: boolean; placeholder?: string; hint?: string } = {}) => (
		<Field label={label} name={name} form={form} set={set} {...opts} />
	);

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>SEO e Google</h1>
				<p>Como o site aparece nas buscas e nas redes sociais, e a ligação com as ferramentas do Google. O título e a descrição de cada solução ficam em “Soluções”.</p>
			</header>

			<div className="admin-form">
				<h2>Página inicial nas buscas</h2>
				{field('Título', 'seo_title')}
				<small className="seo-count">{counter(form.seo_title, 60)}</small>
				{field('Descrição', 'seo_description', { textarea: true })}
				<small className="seo-count">{counter(form.seo_description, 160)}</small>
				<div className="seo-preview" aria-label="Prévia no Google">
					<span>{form.seo_title || 'Título da página'}</span>
					<em>{form.seo_description || 'A descrição da página aparece aqui.'}</em>
				</div>

				<h2>Redes sociais e WhatsApp</h2>
				<MediaField
					label="Imagem de compartilhamento"
					value={form.seo_image}
					onChange={(url) => set('seo_image', url)}
					hint="Aparece quando o link do site é enviado. Tamanho ideal: 1200 × 630 px."
				/>

				<h2>Google Search Console</h2>
				{field('Código de verificação', 'google_site_verification', {
					placeholder: 'Somente o valor do atributo content da meta tag',
					hint: 'No Search Console, escolha a verificação por “Tag HTML” e copie apenas o valor de content.',
				})}
				<p className="admin-note">
					Depois de verificar o site, envie o mapa do site em Search Console → Sitemaps:{' '}
					<a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">/sitemap.xml</a>. O arquivo{' '}
					<a href="/robots.txt" target="_blank" rel="noopener noreferrer">/robots.txt</a> já está configurado.
				</p>

				<h2>Google Analytics</h2>
				{field('ID de medição (GA4)', 'ga_measurement_id', {
					placeholder: 'G-XXXXXXXXXX',
					hint: 'Só é carregado para visitantes que aceitam os cookies de análise.',
				})}

				{field('ID do contêiner do Google Tag Manager (opcional)', 'gtm_container_id', {
					placeholder: 'GTM-XXXXXXX',
					hint: 'Os eventos de WhatsApp, Área do cliente, proposta, formulário e vídeo são enviados ao dataLayer.',
				})}

				<div className="admin-actions">
					<button className="button primary" onClick={() => save(KEYS)} disabled={saving}>
						<Save size={16} /> {saving ? 'Salvando…' : 'Salvar SEO e Google'}
					</button>
					{msg && <span className="admin-msg">{msg}</span>}
				</div>
			</div>
		</div>
	);
}
