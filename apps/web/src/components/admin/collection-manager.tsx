import { useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import pb from '@/lib/api-client';
import { MediaField } from '@/components/admin/media-field';

export type FieldSpec = {
	key: string;
	label: string;
	type?: 'text' | 'textarea' | 'media' | 'video' | 'select' | 'number' | 'date';
	options?: { value: string; label: string }[];
	placeholder?: string;
	hint?: string;
};

type Rec = { id?: string; [key: string]: unknown };

/** Lista com criar, editar e excluir para as coleções simples (clientes, parceiros, mídia, vídeos). */
export function CollectionManager({
	collection,
	title,
	description,
	singular,
	fields,
	defaults,
	titleOf,
	subtitleOf,
	thumbKey,
}: {
	collection: string;
	title: string;
	description: string;
	singular: string;
	fields: FieldSpec[];
	defaults: Rec;
	titleOf: (record: Rec) => string;
	subtitleOf?: (record: Rec) => string;
	thumbKey?: string;
}) {
	const [list, setList] = useState<Rec[]>([]);
	const [editing, setEditing] = useState<Rec | null>(null);
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [msg, setMsg] = useState('');

	const load = () =>
		pb
			.collection(collection)
			.getFullList({ sort: 'sort' })
			.then((rows) => setList(rows as Rec[]))
			.catch(() => setMsg('Não foi possível carregar a lista.'));

	useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [collection]);

	async function save() {
		if (!editing) return;
		setMsg('');
		try {
			if (editing.id) await pb.collection(collection).update(editing.id, editing);
			else await pb.collection(collection).create(editing);
			setEditing(null);
			await load();
			setMsg('Salvo.');
		} catch {
			setMsg('Erro ao salvar. Verifique os campos obrigatórios.');
		}
	}

	async function remove(id: string) {
		await pb.collection(collection).delete(id).catch(() => {});
		setConfirmId(null);
		await load();
	}

	const set = (key: string, value: unknown) => setEditing((e) => (e ? { ...e, [key]: value } : e));

	const input = (f: FieldSpec) => {
		const value = String(editing?.[f.key] ?? '');

		if (f.type === 'media' || f.type === 'video') {
			return (
				<MediaField key={f.key} label={f.label} kind={f.type === 'video' ? 'video' : 'image'} value={value} hint={f.hint} onChange={(url) => set(f.key, url)} />
			);
		}

		return (
			<label key={f.key}>
				{f.label}
				{f.type === 'textarea' ? (
					<textarea rows={3} value={value} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
				) : f.type === 'select' ? (
					<select value={value} onChange={(e) => set(f.key, e.target.value)}>
						{f.options?.map((o) => (
							<option key={o.value} value={o.value}>
								{o.label}
							</option>
						))}
					</select>
				) : (
					<input
						type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
						value={value}
						placeholder={f.placeholder}
						onChange={(e) => set(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
					/>
				)}
				{f.hint && <small className="media-hint">{f.hint}</small>}
			</label>
		);
	};

	return (
		<div className="admin-page">
			<header className="admin-head">
				<h1>{title}</h1>
				<p>{description}</p>
			</header>

			<div className="admin-list">
				{list.length === 0 && <p className="admin-empty">Nada cadastrado ainda.</p>}
				{list.map((r) => (
					<div key={String(r.id)} className="admin-list-item">
						<div className="list-main">
							{thumbKey && r[thumbKey] ? <img className="list-thumb" src={String(r[thumbKey])} alt="" /> : null}
							<div>
								<strong>{titleOf(r) || 'Sem título'}</strong>
								{subtitleOf && <span>{subtitleOf(r)}</span>}
							</div>
						</div>
						<div className="admin-list-actions">
							{confirmId === r.id ? (
								<>
									<button onClick={() => remove(String(r.id))}>Confirmar</button>
									<button onClick={() => setConfirmId(null)}>Cancelar</button>
								</>
							) : (
								<>
									<button onClick={() => setEditing({ ...r })}>
										<Pencil size={15} /> Editar
									</button>
									<button onClick={() => setConfirmId(String(r.id))}>
										<Trash2 size={15} /> Excluir
									</button>
								</>
							)}
						</div>
					</div>
				))}
			</div>

			<div className="admin-actions">
				<button className="button primary" onClick={() => setEditing({ ...defaults, sort: (list.length + 1) * 10 })}>
					<Plus size={16} /> {singular}
				</button>
				{msg && <span className="admin-msg">{msg}</span>}
			</div>

			{editing && (
				<div className="admin-form">
					<h2>{editing.id ? 'Editar' : 'Novo'}</h2>
					{fields.map(input)}
					<div className="admin-actions">
						<button className="button primary" onClick={save}>
							<Save size={16} /> Salvar
						</button>
						<button className="button ghost" onClick={() => setEditing(null)}>
							Cancelar
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
