import { useEffect, useState } from 'react';
import pb from '@/lib/api-client';
import { DEFAULT_SETTINGS, type SiteSettings } from '@/data/site-defaults';

export const counter = (text: string, ideal: number) => `${text.length} caracteres (ideal: até ${ideal})`;

/** Carrega o registro único de configurações do site e salva só os campos de cada página do admin. */
export function useSiteSettings() {
	const [recId, setRecId] = useState<string | null>(null);
	const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS);
	const [loaded, setLoaded] = useState(false);
	const [saving, setSaving] = useState(false);
	const [msg, setMsg] = useState('');

	useEffect(() => {
		pb.collection('site_settings')
			.getFullList()
			.then((list) => {
				const r = list[0];

				if (r) {
					setRecId(r.id);
					setForm({
						...DEFAULT_SETTINGS,
						...(r as Partial<SiteSettings>),
						partner_logos: r.partner_logos ?? [],
						stats: r.stats?.length ? r.stats : DEFAULT_SETTINGS.stats,
						model_figures: r.model_figures?.length ? r.model_figures : DEFAULT_SETTINGS.model_figures,
					} as SiteSettings);
				}
			})
			.catch(() => {})
			.finally(() => setLoaded(true));
	}, []);

	const set = (key: keyof SiteSettings, value: string) => setForm((f) => ({ ...f, [key]: value }) as SiteSettings);

	async function save(keys: (keyof SiteSettings)[], extra: Partial<SiteSettings> = {}) {
		setSaving(true);
		setMsg('');
		try {
			const patch = { ...Object.fromEntries(keys.map((k) => [k, form[k]])), ...extra };

			if (recId) {
				await pb.collection('site_settings').update(recId, patch);
			} else {
				const created = await pb.collection('site_settings').create({ ...form, ...patch });

				setRecId(created.id);
			}

			setForm((f) => ({ ...f, ...extra }));
			setMsg('Alterações salvas.');
		} catch {
			setMsg('Erro ao salvar. Verifique os campos e tente novamente.');
		} finally {
			setSaving(false);
		}
	}

	return { form, setForm, set, loaded, saving, msg, save };
}

type FieldProps = {
	label: string;
	name: keyof SiteSettings;
	form: SiteSettings;
	set: (key: keyof SiteSettings, value: string) => void;
	textarea?: boolean;
	placeholder?: string;
	hint?: string;
};

export function Field({ label, name, form, set, textarea, placeholder, hint }: FieldProps) {
	return (
		<label>
			{label}
			{textarea ? (
				<textarea rows={3} value={form[name] as string} placeholder={placeholder} onChange={(e) => set(name, e.target.value)} />
			) : (
				<input value={form[name] as string} placeholder={placeholder} onChange={(e) => set(name, e.target.value)} />
			)}
			{hint && <small className="media-hint">{hint}</small>}
		</label>
	);
}
