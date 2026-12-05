import type { Route } from './+types/admin-configuracoes';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { SettingsEditor } from '@/components/admin/settings-editor';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Configurações | Administração',
		description: 'Configurações do site.',
		noindex: true,
	});
}

export function clientLoader() {
	requireAdmin();
	return null;
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return <div />;
}

export default function AdminConfiguracoesRoute() {
	return (
		<AdminShell>
			<SettingsEditor />
		</AdminShell>
	);
}
