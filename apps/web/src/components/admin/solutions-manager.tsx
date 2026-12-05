import { useEffect, useState } from 'react';
import pb from '@/lib/api-client';
import { MediaField } from '@/components/admin/media-field';
import { Plus, Save, Trash2, Pencil } from 'lucide-react';

type Solution = {
	id: string;
	slug: string;
	number: string;
	name: string;
	logo: string;
	tagline: string;
	description: string;
	items: string[];
	detail: string;
	cta_text: string;
	cta_link: string;
	sort: number;
	seo_title: string;
	seo_description: string;
};

type EditSolution = Omit<Solution, 'id'> & { id?: string };

const EMPTY: EditSolution = {
	slug: '',
	number: '',
	name: '',
	logo: '',
	tagline: '',
	description: '',
	items: [],
	detail: '',
	cta_text: '',
	cta_link: '/#contato',
	sort: 99,
	seo_title: '',
	seo_description: '',
};

export function SolutionsManager() {
	const [list, setList] = useState<Solution[]>([]);
	const [editing, setEditing] = useState<EditSolution | null>(null);
	const [itemsText, setItemsText] = useState('');
	const [msg, setMsg] = useState('');
	const [confirmId, setConfirmId] = useState<string | null>(null);

	async function load() {
		const r = await pb.collection('solutions').getFullList({ sort: 'sort' }).catch(() => []);
		setList(r as Solution[]);
	}
	useEffect(() => {
		load();
	}, []);

	function startNew() {
		setEditing({ ...EMPTY });
		setItemsText('');
	}
	function startEdit(s: Solution) {
		setEditing({ ...s });
		setItemsText((s.items ?? []).join('\n'));
	}

	async function save() {
		if (!editing) return;
		setMsg('');
		const items = itemsText
			.split('\n')
			.map((s) => s.trim())
			.filter(Boolean);
		const data = { ...editing, items };
		try {
			if (editing.id) await pb.collection('solutions').update(editing.id, data);
			else await pb.collection('solutions').create(data);
			setEditing(null);
			await load();
			setMsg('Solução salva.');
		} catch {
			setMsg('Erro ao salvar. Verifique os campos.');
		}
	}

	async function remove(id: string) {
		await pb.collection('solutions').delete(id).catch(() => {});
		setConfirmId(null);
		await load();
	}

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>Soluções</h1>
				<p>Gerencie as soluções apresentadas no site, incluindo a chamada de contato de cada uma.</p>
			</header>

			<div className="admin-list">
				{list.map((s) => (
					<div key={s.id} className="admin-list-item">
						<div>
							<strong>{s.name}</strong>
							<span>
								/{s.number} · {s.slug}
							</span>
						</div>
						<div className="admin-list-actions">
							{confirmId === s.id ? (
								<>
									<button onClick={() => remove(s.id)}>Confirmar</button>
									<button onClick={() => setConfirmId(null)}>Cancelar</button>
								</>
							) : (
								<>
									<button onClick={() => startEdit(s)}>
										<Pencil size={15} /> Editar
									</button>
									<button onClick={() => setConfirmId(s.id)}>
										<Trash2 size={15} /> Excluir
									</button>
								</>
							)}
						</div>
					</div>
				))}
			</div>

			<button className="button primary" onClick={startNew}>
				<Plus size={16} /> Nova solução
			</button>

			{editing && (
				<div className="admin-form">
					<h2>{editing.id ? 'Editar solução' : 'Nova solução'}</h2>
					<div className="form-row">
						<label>
							Nome
							<input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
						</label>
						<label>
							Slug (URL)
							<input
								value={editing.slug}
								placeholder="tecnologia"
								onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
							/>
						</label>
					</div>
					<div className="form-row">
						<label>
							Número
							<input
								value={editing.number}
								placeholder="01"
								onChange={(e) => setEditing({ ...editing, number: e.target.value })}
							/>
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
					<MediaField label="Logo" value={editing.logo} onChange={(url) => setEditing({ ...editing, logo: url })} />
					<label>
						Tagline
						<input
							value={editing.tagline}
							onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
						/>
					</label>
					<label>
						Descrição
						<textarea
							rows={2}
							value={editing.description}
							onChange={(e) => setEditing({ ...editing, description: e.target.value })}
						/>
					</label>
					<label>
						Detalhe
						<textarea
							rows={3}
							value={editing.detail}
							onChange={(e) => setEditing({ ...editing, detail: e.target.value })}
						/>
					</label>
					<label>
						Itens (um por linha)
						<textarea rows={4} value={itemsText} onChange={(e) => setItemsText(e.target.value)} />
					</label>
					<div className="form-row">
						<label>
							Texto do CTA (chamada de contato)
							<input
								value={editing.cta_text}
								onChange={(e) => setEditing({ ...editing, cta_text: e.target.value })}
							/>
						</label>
						<label>
							Link do CTA
							<input
								value={editing.cta_link}
								onChange={(e) => setEditing({ ...editing, cta_link: e.target.value })}
							/>
						</label>
					</div>
					<h2>SEO da página da solução</h2>
					<label>
						Título no Google (opcional; se vazio, usa o nome da solução)
						<input
							value={editing.seo_title}
							onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
						/>
					</label>
					<small className="seo-count">{editing.seo_title.length} caracteres (ideal: até 60)</small>
					<label>
						Descrição no Google (opcional; se vazia, usa a descrição da solução)
						<textarea
							rows={2}
							value={editing.seo_description}
							onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
						/>
					</label>
					<small className="seo-count">{editing.seo_description.length} caracteres (ideal: até 160)</small>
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
