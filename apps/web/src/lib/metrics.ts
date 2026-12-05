import api from '@/lib/api-client';
import { CookieConsentCategory, isConsentGranted } from '@/lib/cookie-consent';

const SESSION_KEY = 'metrics_session';
const SOURCE_KEY = 'metrics_source';

type Source = { referrer: string; utm_source: string; utm_medium: string; utm_campaign: string };

declare global {
	interface Window {
		gtag?: (...args: unknown[]) => void;
		dataLayer?: unknown[];
	}
}

const sessionId = (): string => {
	let id = sessionStorage.getItem(SESSION_KEY);

	if (!id) {
		id = crypto.randomUUID().replaceAll('-', '').slice(0, 20);
		sessionStorage.setItem(SESSION_KEY, id);
	}

	return id;
};

/** Origem da visita: guardada na primeira página da sessão para não se perder na navegação. */
const sessionSource = (): Source => {
	const saved = sessionStorage.getItem(SOURCE_KEY);

	if (saved) {
		return JSON.parse(saved) as Source;
	}

	const params = new URLSearchParams(location.search);
	let referrer = '';

	try {
		const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';

		referrer = host && host !== location.hostname.replace(/^www\./, '') ? host : '';
	} catch {
		referrer = '';
	}

	const source: Source = {
		referrer,
		utm_source: params.get('utm_source') ?? '',
		utm_medium: params.get('utm_medium') ?? '',
		utm_campaign: params.get('utm_campaign') ?? '',
	};

	sessionStorage.setItem(SOURCE_KEY, JSON.stringify(source));

	return source;
};

const deviceType = (): string => (innerWidth < 768 ? 'Celular' : innerWidth < 1024 ? 'Tablet' : 'Computador');

const clip = (value: string, max = 120) => value.trim().replace(/\s+/g, ' ').slice(0, max);

/** Registra um evento anônimo; só funciona depois que o visitante aceita os cookies de análise. */
export function trackEvent(type: string, label = '', solution = ''): void {
	if (typeof window === 'undefined' || !isConsentGranted(CookieConsentCategory.Analytics)) return;

	api
		.collection('metrics_events')
		.create({
			type,
			label: clip(label),
			solution,
			path: location.pathname,
			session_id: sessionId(),
			device: deviceType(),
			...sessionSource(),
		})
		.catch(() => {});

	window.gtag?.('event', type, { event_label: clip(label) });
	window.dataLayer?.push({ event: type, event_label: clip(label), solution });
}

let gaLoaded = false;

/** Carrega o Google Analytics (GA4) uma única vez, apenas com consentimento de análise. */
export function loadGoogleAnalytics(measurementId: string): void {
	if (gaLoaded || !measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;
	if (!isConsentGranted(CookieConsentCategory.Analytics)) return;

	gaLoaded = true;
	window.dataLayer = window.dataLayer ?? [];
	window.gtag = function gtag() {
		// eslint-disable-next-line prefer-rest-params
		window.dataLayer?.push(arguments);
	};
	window.gtag('js', new Date());
	window.gtag('config', measurementId, { send_page_view: false });

	const script = document.createElement('script');

	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
	document.head.appendChild(script);
}

let gtmLoaded = false;

/** Carrega o Google Tag Manager uma única vez, apenas com consentimento de análise. */
export function loadTagManager(containerId: string): void {
	if (gtmLoaded || !/^GTM-[A-Z0-9]+$/i.test(containerId)) return;
	if (!isConsentGranted(CookieConsentCategory.Analytics)) return;

	gtmLoaded = true;
	window.dataLayer = window.dataLayer ?? [];
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

	const script = document.createElement('script');

	script.async = true;
	script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
	document.head.appendChild(script);
}

export function trackPageView(path: string): void {
	trackEvent('page_view');
	window.gtag?.('event', 'page_view', { page_path: path });
}

/** Tipo e rótulo do clique, quando ele merece ser medido. */
export function describeClick(target: Element): { type: string; label: string } | null {
	const link = target.closest('a, button');

	if (!link) return null;

	const href = link.getAttribute('href') ?? '';
	const text = link.textContent ?? '';

	if (/wa\.me|api\.whatsapp\.com|whatsapp:/i.test(href)) return { type: 'whatsapp_click', label: clip(text) || 'WhatsApp' };
	if (href.startsWith('tel:')) return { type: 'phone_click', label: href.slice(4) };
	if (href.startsWith('mailto:')) return { type: 'email_click', label: href.slice(7) };
	if (link.matches('.header-cta') || /Área do cliente/i.test(text)) return { type: 'client_area_click', label: clip(text) };
	if (/proposta|especialista|equipe de/i.test(text) || /[?&]solucao=/.test(href)) return { type: 'proposal_click', label: clip(text) };
	if (link.matches('.button, .need-card, .case-card, .solution-more')) {
		return { type: 'cta_click', label: clip(text) };
	}

	return null;
}
