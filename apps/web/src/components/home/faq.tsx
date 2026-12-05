import { useState } from 'react';
import { Plus } from 'lucide-react';

type Faq = { id: string; question: string; answer: string };

export function Faq({ faqs, tone }: { faqs: Faq[]; tone?: 'white' | 'light' }) {
	const [open, setOpen] = useState<string | null>(null);

	if (!faqs || faqs.length === 0) return null;

	return (
		<section className={`faq section-rail${tone ? ` tone-${tone}` : ''}`} id="faq">
			<div className="section-label">
				<span>PERGUNTAS FREQUENTES</span>
				<span>DÚVIDAS COMUNS</span>
			</div>
			<div className="faq-heading">
				<h2>
					Perguntas <em>frequentes.</em>
				</h2>
			</div>
			<div className="faq-list">
				{faqs.map((f) => (
					<div key={f.id} className="faq-item">
						<button
							className="faq-q"
							onClick={() => setOpen(open === f.id ? null : f.id)}
							aria-expanded={open === f.id}
						>
							<span>{f.question}</span>
							<Plus size={18} className={open === f.id ? 'rotated' : ''} />
						</button>
						{open === f.id && <p className="faq-a">{f.answer}</p>}
					</div>
				))}
			</div>
		</section>
	);
}
