export function initCopyBib(): void {
	const timers = new WeakMap<HTMLButtonElement, number>();

	function resetCopyButton(btn: HTMLButtonElement) {
		const prev = timers.get(btn);
		if (prev) window.clearTimeout(prev);
		btn.textContent = 'Copy BibTeX';
		const status = btn.parentElement?.querySelector<HTMLElement>('.copy-status');
		if (status) status.textContent = '';
	}

	document.querySelectorAll<HTMLButtonElement>('[data-copy-bib]').forEach((btn) => {
		if (btn.dataset.copyBound) return;
		btn.dataset.copyBound = '1';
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

	const dialog = document.getElementById('bib-dialog') as HTMLDialogElement | null;
	if (!dialog || dialog.dataset.bibBound) return;
	dialog.dataset.bibBound = '1';

	const paperEl = dialog.querySelector<HTMLElement>('[data-bib-paper]');
	const codeEl = dialog.querySelector<HTMLElement>('[data-bib-code]');
	const copyBtn = dialog.querySelector<HTMLButtonElement>('[data-bib-copy]');

	document.querySelectorAll<HTMLButtonElement>('[data-open-bib]').forEach((trigger) => {
		if (trigger.dataset.bibBound) return;
		trigger.dataset.bibBound = '1';
		trigger.addEventListener('click', () => {
			const raw = trigger.dataset.openBib ?? '';
			const title = trigger.dataset.bibTitle ?? '';
			if (paperEl) paperEl.textContent = title;
			if (codeEl) codeEl.textContent = raw;
			if (copyBtn) {
				copyBtn.dataset.copyBib = raw;
				copyBtn.setAttribute('aria-label', title ? `Copy BibTeX for ${title}` : 'Copy BibTeX');
				resetCopyButton(copyBtn);
			}
			dialog.showModal();
		});
	});

	dialog.addEventListener('close', () => {
		dialog.returnValue = '';
		if (copyBtn) resetCopyButton(copyBtn);
	});

	// Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., Safari)
	if (!('closedBy' in HTMLDialogElement.prototype)) {
		const outside = (e: PointerEvent) => {
			const r = dialog.getBoundingClientRect();
			return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
		};
		let pressedOutside = false;
		dialog.addEventListener('pointerdown', (e) => {
			pressedOutside = outside(e);
		});
		dialog.addEventListener('pointerup', (e) => {
			if (pressedOutside && outside(e)) dialog.close();
			pressedOutside = false;
		});
	}
}
