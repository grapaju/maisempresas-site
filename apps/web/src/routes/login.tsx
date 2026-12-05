import type { Route } from './+types/login';
import { redirect, useNavigate } from 'react-router';
import { seo } from '@/lib/seo';
import pb from '@/lib/api-client';
import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'Acesso administrativo | Mais Empresas',
		description: 'Área restrita do Mais Empresas.',
		noindex: true,
	});
}

export function clientLoader() {
	const record = pb.authStore.record as { role?: string } | null;
	if (pb.authStore.isValid && record?.role === 'admin') throw redirect('/admin');
	return null;
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return null;
}

export default function LoginRoute() {
	const navigate = useNavigate();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	const [resetMsg, setResetMsg] = useState('');

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError('');
		try {
			await pb.login(email, password);
			navigate('/admin', { replace: true });
		} catch {
			setError('Credenciais inválidas. Verifique e-mail e senha.');
		} finally {
			setLoading(false);
		}
	}

	async function resetPassword() {
		if (!email) {
			setResetMsg('Informe seu e-mail no campo acima para receber o link.');
			return;
		}
		try {
			await pb.requestPasswordReset(email);
			setResetMsg('Se o e-mail estiver cadastrado, você receberá um link para definir sua senha.');
		} catch {
			setResetMsg('Não foi possível enviar o link. Tente novamente.');
		}
	}

	return (
		<main className="login-page">
			<div className="login-card">
				<a href="/" className="login-back">
					← Voltar ao site
				</a>
				<h1>Acesso administrativo</h1>
				<p className="login-sub">Entre para gerenciar conteúdos, soluções e métricas do site.</p>
				<form onSubmit={onSubmit}>
					<label>
						E-mail
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
							placeholder="voce@empresa.com.br"
						/>
					</label>
					<label>
						Senha
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							placeholder="••••••••"
						/>
					</label>
					{error && (
						<p className="login-error" role="alert">
							{error}
						</p>
					)}
					<button className="button primary" type="submit" disabled={loading}>
						{loading ? 'Entrando…' : 'Entrar'} <ArrowUpRight size={18} />
					</button>
				</form>
				<button className="login-reset" onClick={resetPassword}>
					Esqueci minha senha
				</button>
				{resetMsg && <p className="login-info">{resetMsg}</p>}
			</div>
		</main>
	);
}
