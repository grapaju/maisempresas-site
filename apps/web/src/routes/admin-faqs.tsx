import type { Route } from './+types/admin-faqs';
import { seo } from '@/lib/seo';
import { requireAdmin } from '@/lib/require-admin';
import { AdminShell } from '@/components/admin/admin-shell';
import { FaqsManager } from '@/components/admin/faqs-manager';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Perguntas frequentes | Administração',
		description: 'Gestão das perguntas frequentes do site.',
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

export default function AdminFaqsRoute() {
	return (
		<AdminShell>
			<FaqsManager />
		</AdminShell>
	);
}
