export function initCopyBib(): void {
	const timers = new WeakMap<HTMLButtonElement, number>();
	document.querySelectorAll<HTMLButtonElement>('[data-copy-bib]').forEach((btn) => {
		btn.addEventListener('click', async () => {
			const text = btn.dataset.copyBib ?? '';
			const status = btn.parentElement?.querySelector<HTMLElement>('.copy-status');
			const prev = timers.get(btn);
			if (prev) window.clearTimeout(prev);

			try {
				await navigator.clipboard.writeText(text);
				btn.textContent = 'Copied';
				if (status) status.textContent = 'BibTeX copied to clipboard.';
			} catch {
				btn.textContent = 'Copy failed';
				if (status) status.textContent = 'Select the citation block above to copy manually.';
			}

			const id = window.setTimeout(() => {
				btn.textContent = 'Copy BibTeX';
				if (status) status.textContent = '';
			}, 2200);
			timers.set(btn, id);
		});
	});
}
