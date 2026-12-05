import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { Figure, SiteSettings } from '@/data/site-defaults';
import { MediaField } from '@/components/admin/media-field';
import { Field, useSiteSettings } from '@/components/admin/settings-form';

const figuresToText = (list: Figure[]) => list.map((f) => `${f.value} || ${f.label}`).join('\n');

const textToFigures = (text: string): Figure[] =>
	text
		.split('\n')
		.map((line) => {
			const [value, ...rest] = line.split('||');
			return { value: (value ?? '').trim(), label: rest.join('||').trim() };
		})
		.filter((f) => f.value);

const TABS = [
	{ id: 'inicio', label: 'Início (topo)' },
	{ id: 'numeros', label: 'Números' },
	{ id: 'sobre', label: 'Sobre o grupo' },
	{ id: 'projeto', label: 'Projeto modelo' },
] as const;

const KEYS: (keyof SiteSettings)[] = [
	'hero_eyebrow', 'hero_title', 'hero_title_em', 'hero_title_end', 'hero_subtitle', 'hero_cta',
	'about_lead', 'about_link', 'purpose_line', 'purpose_strong',
	'model_title', 'model_text', 'model_image',
];

export function ContentEditor() {
	const { form, set, loaded, saving, msg, save } = useSiteSettings();
	const [tab, setTab] = useState<(typeof TABS)[number]['id']>('inicio');
	const [aboutText, setAboutText] = useState('');
	const [statsText, setStatsText] = useState('');
	const [figuresText, setFiguresText] = useState('');

	useEffect(() => {
		if (!loaded) return;
		setAboutText(form.about_body.join('\n\n'));
		setStatsText(figuresToText(form.stats));
		setFiguresText(figuresToText(form.model_figures));
		// Os textos são preenchidos uma única vez, quando o conteúdo termina de carregar.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [loaded]);

	const field = (label: string, name: keyof SiteSettings, opts: { textarea?: boolean; placeholder?: string } = {}) => (
		<Field label={label} name={name} form={form} set={set} {...opts} />
	);

	function onSave() {
		save(KEYS, {
			about_body: aboutText.split('\n\n').map((s) => s.trim()).filter(Boolean),
			stats: textToFigures(statsText),
			model_figures: textToFigures(figuresText),
		});
	}

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Conteúdo do site</h1>
				<p>Edite os textos e as imagens de cada parte da página inicial. Título e descrição para o Google ficam em “SEO e Google”.</p>
			</header>

			<div className="admin-tabs" role="tablist">
				{TABS.map((t) => (
					<button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
						{t.label}
					</button>
				))}
			</div>

			<div className="admin-form">
				{tab === 'inicio' && (
					<>
						<h2>Seção principal</h2>
						{field('Texto de destaque (acima do título)', 'hero_eyebrow')}
						<div className="form-row">
							{field('Início do título', 'hero_title')}
							{field('Palavra em destaque (azul)', 'hero_title_em')}
						</div>
						{field('Final do título', 'hero_title_end')}
						{field('Subtítulo', 'hero_subtitle', { textarea: true })}
						{field('Texto do botão principal', 'hero_cta')}
					</>
				)}

				{tab === 'numeros' && (
					<>
						<h2>Faixa de números</h2>
						<label>
							Números (um por linha, no formato: Número || descrição)
							<textarea rows={5} value={statsText} onChange={(e) => setStatsText(e.target.value)} />
						</label>
					</>
				)}

				{tab === 'sobre' && (
					<>
						<h2>Sobre o grupo</h2>
						{field('Frase de destaque', 'about_lead', { textarea: true })}
						<label>
							Parágrafos (separe por uma linha em branco)
							<textarea rows={6} value={aboutText} onChange={(e) => setAboutText(e.target.value)} />
						</label>
						{field('Texto do link', 'about_link')}
						<div className="form-row">
							{field('Linha do propósito', 'purpose_line')}
							{field('Destaque do propósito', 'purpose_strong')}
						</div>
					</>
				)}

				{tab === 'projeto' && (
					<>
						<h2>Projeto modelo</h2>
						{field('Título', 'model_title')}
						{field('Descrição', 'model_text', { textarea: true })}
						<MediaField label="Foto do projeto" value={form.model_image} onChange={(url) => set('model_image', url)} />
						<label>
							Números (um por linha, no formato: Número || descrição)
							<textarea rows={4} value={figuresText} onChange={(e) => setFiguresText(e.target.value)} />
						</label>
					</>
				)}

				<div className="admin-actions">
					<button className="button primary" onClick={onSave} disabled={saving}>
						<Save size={16} /> {saving ? 'Salvando…' : 'Salvar conteúdo'}
					</button>
					{msg && <span className="admin-msg">{msg}</span>}
				</div>
			</div>
		</div>
	);
}
