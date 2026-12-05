import { useEffect, useRef } from 'react';
import { useLocation, useRouteLoaderData } from 'react-router';
import { describeClick, loadGoogleAnalytics, loadTagManager, trackEvent, trackPageView } from '@/lib/metrics';
import { CookieConsentCategory, isConsentGranted } from '@/lib/cookie-consent';

/**
 * Mede visitas, cliques em botões e contatos para o painel e, se configurado,
 * para o Google Analytics. Tudo só começa depois que o visitante aceita os
 * cookies de análise, e recomeça no momento em que ele aceita.
 */
export function MetricsTracker() {
	const location = useLocation();
	const root = useRouteLoaderData('root') as { gaId?: string; gtmId?: string } | undefined;
	const gaId = root?.gaId ?? '';
	const gtmId = root?.gtmId ?? '';
	const lastPath = useRef('');

	useEffect(() => {
		const fire = () => {
			if (!isConsentGranted(CookieConsentCategory.Analytics)) return;
			if (/^\/(admin|login)/.test(location.pathname)) return;

			loadGoogleAnalytics(gaId);
			loadTagManager(gtmId);

			if (lastPath.current === location.pathname) return;

			lastPath.current = location.pathname;
			trackPageView(location.pathname);
		};

		fire();
		window.addEventListener('cc:onConsent', fire);
		window.addEventListener('cc:onChange', fire);

		return () => {
			window.removeEventListener('cc:onConsent', fire);
			window.removeEventListener('cc:onChange', fire);
		};
	}, [location.pathname, gaId, gtmId]);

	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			if (/^\/(admin|login)/.test(window.location.pathname)) return;

			const click = event.target instanceof Element ? describeClick(event.target) : null;

			if (click) trackEvent(click.type, click.label);
		};

		document.addEventListener('click', onClick);

		return () => document.removeEventListener('click', onClick);
	}, []);

	return null;
}
