import { useEffect, useState } from 'react';
import pb from '@/lib/api-client';
import { Plus, Save, Trash2, Pencil } from 'lucide-react';

type Solution = { id: string; name: string };
type Proof = {
	id: string;
	title: string;
	description: string;
	image: string;
	solution: string;
	sort: number;
	is_example: boolean;
	client: string;
	segment: string;
	highlight: string;
	quote: string;
	quote_short: string;
	quote_author: string;
	quote_role: string;
	featured: boolean;
	slug: string;
	challenge: string;
	approach: string;
	result: string;
	metrics: { value: string; label: string }[];
};
type EditProof = Omit<Proof, 'id'> & { id?: string };

export function ProofsManager() {
	const [list, setList] = useState<Proof[]>([]);
	const [solutions, setSolutions] = useState<Solution[]>([]);
	const [editing, setEditing] = useState<EditProof | null>(null);
	const [file, setFile] = useState<File | null>(null);
	const [metricsText, setMetricsText] = useState('');
	const [msg, setMsg] = useState('');
	const [confirmId, setConfirmId] = useState<string | null>(null);

	async function load() {
		const [p, s] = await Promise.all([
			pb.collection('experience_proofs').getFullList({ sort: 'sort' }).catch(() => []),
			pb.collection('solutions').getFullList({ sort: 'sort' }).catch(() => []),
		]);
		setList(p as Proof[]);
		setSolutions(s as Solution[]);
	}
	useEffect(() => {
		load();
	}, []);

	function startNew() {
		setEditing({
			title: '', description: '', image: '', solution: solutions[0]?.id ?? '', sort: 99, is_example: true,
			client: '', segment: 'privado', highlight: '', quote: '', quote_short: '', quote_author: '', quote_role: '', featured: false,
			slug: '', challenge: '', approach: '', result: '', metrics: [],
		});
		setMetricsText('');
		setFile(null);
	}
	function startEdit(p: Proof) {
		setEditing({ ...p });
		setMetricsText((p.metrics ?? []).map((m) => ` || `).join('\n'));
		setFile(null);
	}

	async function save() {
		if (!editing) return;
		setMsg('');
		const fd = new FormData();
		fd.set('title', editing.title);
		fd.set('description', editing.description);
		fd.set('solution', editing.solution);
		fd.set('sort', String(editing.sort));
		fd.set('is_example', String(editing.is_example));
		fd.set('featured', String(editing.featured));
		for (const key of ['client', 'segment', 'highlight', 'quote', 'quote_short', 'quote_author', 'quote_role', 'slug', 'challenge', 'approach', 'result'] as const) fd.set(key, editing[key] ?? '');
		fd.set(
			'metrics',
			JSON.stringify(
				metricsText
					.split('\n')
					.map((line) => {
						const [value, ...rest] = line.split('||');
						return { value: (value ?? '').trim(), label: rest.join('||').trim() };
					})
					.filter((m) => m.value),
			),
		);
		if (file) fd.set('image', file);
		try {
			if (editing.id) await pb.collection('experience_proofs').update(editing.id, fd);
			else await pb.collection('experience_proofs').create(fd);
			setEditing(null);
			await load();
			setMsg('Prova salva.');
		} catch {
			setMsg('Erro ao salvar. Verifique os campos.');
		}
	}

	async function remove(id: string) {
		await pb.collection('experience_proofs').delete(id).catch(() => {});
		setConfirmId(null);
		await load();
	}

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Cases</h1>
				<p>
					Cadastre os projetos entregues, com depoimento do cliente. Itens marcados como rascunho não aparecem no site.
					Os cases em destaque ficam no topo da página inicial.
				</p>
			</header>

			<div className="admin-list">
				{list.map((p) => (
					<div key={p.id} className="admin-list-item">
						<div>
							<strong>{p.title || 'Sem título'}</strong>
							<span>{[p.client, p.is_example ? 'Rascunho (não publicado)' : 'Publicado', p.featured ? 'Destaque' : ''].filter(Boolean).join(' · ')}</span>
						</div>
						<div className="admin-list-actions">
							{confirmId === p.id ? (
								<>
									<button onClick={() => remove(p.id)}>Confirmar</button>
									<button onClick={() => setConfirmId(null)}>Cancelar</button>
								</>
							) : (
								<>
									<button onClick={() => startEdit(p)}>
										<Pencil size={15} /> Editar
									</button>
									<button onClick={() => setConfirmId(p.id)}>
										<Trash2 size={15} /> Excluir
									</button>
								</>
							)}
						</div>
					</div>
				))}
			</div>

			<button className="button primary" onClick={startNew}>
				<Plus size={16} /> Novo case
			</button>

			{editing && (
				<div className="admin-form">
					<h2>{editing.id ? 'Editar case' : 'Novo case'}</h2>
					<div className="form-row">
						<label>
							Cliente
							<input value={editing.client} onChange={(e) => setEditing({ ...editing, client: e.target.value })} />
						</label>
						<label>
							Segmento
							<select value={editing.segment} onChange={(e) => setEditing({ ...editing, segment: e.target.value })}>
								<option value="privado">Empresa privada</option>
								<option value="publico">Órgão público</option>
								<option value="terceiro">Terceiro setor</option>
							</select>
						</label>
					</div>
					<label>
						Título do case
						<input
							value={editing.title}
							onChange={(e) => setEditing({ ...editing, title: e.target.value })}
						/>
					</label>
					<label>
						Descrição
						<textarea
							rows={3}
							value={editing.description}
							onChange={(e) => setEditing({ ...editing, description: e.target.value })}
						/>
					</label>
					<label>
						Destaque em números (ex.: mais de 1.000 câmeras)
						<input value={editing.highlight} onChange={(e) => setEditing({ ...editing, highlight: e.target.value })} />
					</label>
					<label>
						Depoimento completo (página do case)
						<textarea rows={3} value={editing.quote} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} />
					</label>
					<label>
						Trecho curto do depoimento (cards da home, sem cortar a frase)
						<textarea rows={2} value={editing.quote_short} onChange={(e) => setEditing({ ...editing, quote_short: e.target.value })} />
					</label>
					<div className="form-row">
						<label>
							Autor do depoimento
							<input value={editing.quote_author} onChange={(e) => setEditing({ ...editing, quote_author: e.target.value })} />
						</label>
						<label>
							Cargo
							<input value={editing.quote_role} onChange={(e) => setEditing({ ...editing, quote_role: e.target.value })} />
						</label>
					</div>
					<h2>Página do case</h2>
					<label>
						Endereço da página (ex.: jardins-de-monet; deixe vazio para não criar a página)
						<input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} />
					</label>
					<label>
						Desafio
						<textarea rows={2} value={editing.challenge} onChange={(e) => setEditing({ ...editing, challenge: e.target.value })} />
					</label>
					<label>
						Solução entregue
						<textarea rows={2} value={editing.approach} onChange={(e) => setEditing({ ...editing, approach: e.target.value })} />
					</label>
					<label>
						Resultado
						<textarea rows={2} value={editing.result} onChange={(e) => setEditing({ ...editing, result: e.target.value })} />
					</label>
					<label>
						Números (um por linha, no formato: Número || descrição)
						<textarea rows={3} value={metricsText} onChange={(e) => setMetricsText(e.target.value)} />
					</label>
					<div className="form-row">
						<label>
							Solução relacionada
							<select
								value={editing.solution}
								onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
							>
								<option value="">Sem solução</option>
								{solutions.map((s) => (
									<option key={s.id} value={s.id}>
										{s.name}
									</option>
								))}
							</select>
						</label>
						<label>
							Ordem
							<input
								type="number"
								value={editing.sort}
								onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })}
							/>
						</label>
					</div>
					<label>
						Imagem
						<input
							type="file"
							accept="image/*"
							onChange={(e) => setFile(e.target.files?.[0] ?? null)}
						/>
					</label>
					{editing.id && editing.image && (
						<img
							className="admin-preview"
							src={pb.files.getURL(
								{ id: editing.id, collectionName: 'experience_proofs' } as never,
								editing.image,
							)}
							alt="Prévia"
						/>
					)}
					<label className="consent">
						<input
							type="checkbox"
							checked={editing.is_example}
							onChange={(e) => setEditing({ ...editing, is_example: e.target.checked })}
						/>{' '}
						<span>Rascunho (não exibe no site)</span>
					</label>
					<label className="consent">
						<input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />{' '}
						<span>Destaque na página inicial</span>
					</label>
					<div className="admin-actions">
						<button className="button primary" onClick={save}>
							<Save size={16} /> Salvar
						</button>
						<button className="button ghost" onClick={() => setEditing(null)}>
							Cancelar
						</button>
						{msg && <span className="admin-msg">{msg}</span>}
					</div>
				</div>
			)}
		</div>
	);
}
