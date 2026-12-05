import type { Route } from './+types/admin-provas';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { ProofsManager } from '@/components/admin/proofs-manager';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Provas de experiência | Administração',
		description: 'Gestão das provas de experiência do site.',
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

export default function AdminProvasRoute() {
	return (
		<AdminShell>
			<ProofsManager />
		</AdminShell>
	);
}
