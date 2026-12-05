import { useCookieBanner } from '@/hooks/use-cookie-banner';
import { ShieldCheck } from 'lucide-react';
import { PRIVACY_PATH } from '@/data/privacy-policy';

export function CookieBanner() {
	const banner = useCookieBanner();

	if (!banner.isOpen) return null;

	return (
		<div className="cookie-banner" role="dialog" aria-label="Consentimento de cookies">
			<div className="cookie-inner">
				<div className="cookie-text">
					<ShieldCheck size={22} />
					<p>
						Usamos cookies necessários para o funcionamento do site e, com a sua permissão, cookies de
						análise para melhorar sua experiência. Saiba mais na <a href={PRIVACY_PATH}>Política de privacidade</a>.
					</p>
				</div>
				{banner.isCustomizing && (
					<fieldset className="cookie-choices">
						<label>
							<input
								type="checkbox"
								checked={banner.choices.analytics}
								onChange={(e) => banner.setChoice('analytics', e.target.checked)}
							/>
							<span>
								<strong>Análise</strong> — métricas de visita ao site.
							</span>
						</label>
						<label>
							<input
								type="checkbox"
								checked={banner.choices.marketing}
								onChange={(e) => banner.setChoice('marketing', e.target.checked)}
							/>
							<span>
								<strong>Marketing</strong> — personalização e anúncios.
							</span>
						</label>
						<label>
							<input
								type="checkbox"
								checked={banner.choices.platformAnalytics}
								onChange={(e) => banner.setChoice('platformAnalytics', e.target.checked)}
							/>
							<span>
								<strong>Análise da plataforma</strong> — melhoria do funcionamento do site.
							</span>
						</label>
					</fieldset>
				)}
				<div className="cookie-actions">
					<button className="cookie-btn ghost" onClick={banner.rejectOptional}>
						Somente necessários
					</button>
					{banner.isCustomizing ? (
						<button className="cookie-btn" onClick={banner.saveChoices}>
							Salvar escolhas
						</button>
					) : (
						<button className="cookie-btn ghost" onClick={banner.customize}>
							Personalizar
						</button>
					)}
					<button className="cookie-btn primary" onClick={banner.acceptAll}>
						Aceitar todos
					</button>
				</div>
			</div>
		</div>
	);
}
