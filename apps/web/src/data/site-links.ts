/** Endereços das páginas de solução, num só lugar: menus, rodapé, cards e botões usam estes valores. */
export const SOLUTION_SLUGS = { tecnologia: 'tecnologia', wifi: 'wifi', guiar: 'guiar' } as const;

export const solutionPath = (slug: string) => `/solucoes/${slug}`;

/** Endereços antigos que ainda recebem acessos e são redirecionados (301) para o atual. */
export const LEGACY_SOLUTION_SLUGS: Record<string, string> = { guias: SOLUTION_SLUGS.guiar };

export const SOLUTION_LINKS = [
	{ slug: SOLUTION_SLUGS.tecnologia, label: 'MAIS Tecnologia', href: solutionPath(SOLUTION_SLUGS.tecnologia) },
	{ slug: SOLUTION_SLUGS.wifi, label: 'MAIS Wi-Fi', href: solutionPath(SOLUTION_SLUGS.wifi) },
	{ slug: SOLUTION_SLUGS.guiar, label: 'MAIS GuIAr', href: solutionPath(SOLUTION_SLUGS.guiar) },
] as const;
