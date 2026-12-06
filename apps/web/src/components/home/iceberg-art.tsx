import { ICEBERG_ARIA_LABEL, ICEBERG_LABELS } from '@/data/hero-labels';
import { IcebergSvg } from '@/components/home/iceberg-svg';

const LabelBlock = ({ position }: { position: 'top' | 'bottom' }) => {
	const { eyebrow, title, text } = ICEBERG_LABELS[position];

	return (
		<div className={`berg-label berg-label-${position}`}>
			<p className="berg-eyebrow">{eyebrow}</p>
			<p className="berg-title">{title}</p>
			<p className="berg-text">{text}</p>
		</div>
	);
};

/** Iceberg animado com os rótulos alinhados à linha horizontal do desenho (posição em CSS: --waterline). */
export function IcebergArt() {
	return (
		<div className="iceberg-art">
			<div className="berg-figure">
				<IcebergSvg label={ICEBERG_ARIA_LABEL} />
				<span className="berg-link" aria-hidden="true" />
				<LabelBlock position="top" />
				<LabelBlock position="bottom" />
			</div>
		</div>
	);
}
