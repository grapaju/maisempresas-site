import { Save } from 'lucide-react';
import type { SiteSettings } from '@/data/site-defaults';
import { Field, useSiteSettings } from '@/components/admin/settings-form';

const KEYS: (keyof SiteSettings)[] = [
	'contact_email', 'contact_phone', 'client_area_url', 'whatsapp_url', 'footer_tagline_1', 'footer_tagline_2',
];

export function SettingsEditor() {
	const { form, set, saving, msg, save } = useSiteSettings();
	const field = (label: string, name: keyof SiteSettings, opts: { placeholder?: string; hint?: string } = {}) => (
		<Field label={label} name={name} form={form} set={set} {...opts} />
	);

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Configurações</h1>
				<p>Dados de contato da empresa, links de atendimento e frases do rodapé.</p>
			</header>

			<div className="admin-form">
				<h2>Contato da empresa</h2>
				<div className="form-row">
					{field('E-mail', 'contact_email')}
					{field('Telefone', 'contact_phone')}
				</div>

				<h2>Atendimento</h2>
				{field('Link da Área do cliente', 'client_area_url', { placeholder: 'https://...' })}
				{field('Link do WhatsApp', 'whatsapp_url', { placeholder: 'https://wa.me/55...', hint: 'Se ficar vazio, os botões levam ao formulário de contato.' })}

				<h2>Rodapé</h2>
				<div className="form-row">
					{field('Frase 1', 'footer_tagline_1')}
					{field('Frase 2', 'footer_tagline_2')}
				</div>

				<div className="admin-actions">
					<button className="button primary" onClick={() => save(KEYS)} disabled={saving}>
						<Save size={16} /> {saving ? 'Salvando…' : 'Salvar configurações'}
					</button>
					{msg && <span className="admin-msg">{msg}</span>}
				</div>
			</div>
		</div>
	);
}
