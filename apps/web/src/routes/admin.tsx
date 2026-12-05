import type { Route } from './+types/admin';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { Dashboard } from '@/components/admin/dashboard';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Painel administrativo | Mais Empresas',
		description: 'Área administrativa do Mais Empresas.',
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

export default function AdminRoute() {
	return (
		<AdminShell>
			<Dashboard />
		</AdminShell>
	);
}
