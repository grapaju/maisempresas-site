import type { Figure } from '@/data/site-defaults';

/**
 * Faixa azul de números da home: valores institucionais, arredondados para baixo.
 * É o único lugar a editar; `hidden: true` tira o número do site sem apagá-lo.
 */
export const STATS_CONFIG: (Figure & { hidden?: boolean })[] = [
	{ value: '20 anos', label: 'de atuação em todo o Brasil' },
	{ value: '+400', label: 'veículos monitorados com gravador MDVR' },
	{ value: '+30 mil', label: 'acessos Wi-Fi por dia' },
	// TODO(confirmar): 4º número da faixa, a ser definido pelo cliente.
	{ value: '', label: '', hidden: true },
];

export const VISIBLE_STATS: Figure[] = STATS_CONFIG.filter((s) => !s.hidden && s.value).map(({ value, label }) => ({ value, label }));
