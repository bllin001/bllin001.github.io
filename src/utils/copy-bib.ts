function bindLightDismissFallback(dialog: HTMLDialogElement): void {
	// Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., Safari)
	if ('closedBy' in HTMLDialogElement.prototype) return;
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

	const bibDialog = document.getElementById('bib-dialog') as HTMLDialogElement | null;
	if (bibDialog && !bibDialog.dataset.bibBound) {
		bibDialog.dataset.bibBound = '1';
		const paperEl = bibDialog.querySelector<HTMLElement>('[data-bib-paper]');
		const codeEl = bibDialog.querySelector<HTMLElement>('[data-bib-code]');
		const copyBtn = bibDialog.querySelector<HTMLButtonElement>('[data-bib-copy]');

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
				bibDialog.showModal();
			});
		});

		bibDialog.addEventListener('close', () => {
			bibDialog.returnValue = '';
			if (copyBtn) resetCopyButton(copyBtn);
		});

		bindLightDismissFallback(bibDialog);
	}

	const figDialog = document.getElementById('fig-dialog') as HTMLDialogElement | null;
	if (figDialog && !figDialog.dataset.figBound) {
		figDialog.dataset.figBound = '1';
		const titleEl = figDialog.querySelector<HTMLElement>('[data-fig-title]');
		const captionEl = figDialog.querySelector<HTMLElement>('[data-fig-caption]');
		const stageEl = figDialog.querySelector<HTMLElement>('[data-fig-stage]');
		const imgLight = figDialog.querySelector<HTMLImageElement>('[data-fig-img-light]');
		const imgDark = figDialog.querySelector<HTMLImageElement>('[data-fig-img-dark]');
		const imgSingle = figDialog.querySelector<HTMLImageElement>('[data-fig-img-single]');

		document.querySelectorAll<HTMLButtonElement>('[data-open-figure]').forEach((trigger) => {
			if (trigger.dataset.figBound) return;
			trigger.dataset.figBound = '1';
			trigger.addEventListener('click', () => {
				const title = trigger.dataset.figTitle ?? 'Figure preview';
				const caption = trigger.dataset.figAlt ?? '';
				const lightSrc = trigger.dataset.figLight ?? '';
				const darkSrc = trigger.dataset.figDark ?? '';

				if (titleEl) titleEl.textContent = title;
				if (captionEl) captionEl.textContent = caption;

				if (darkSrc && imgLight && imgDark && imgSingle) {
					stageEl?.classList.add('fig-dialog-stage--adaptive');
					imgLight.src = lightSrc;
					imgLight.alt = caption;
					imgLight.hidden = false;
					imgDark.src = darkSrc;
					imgDark.alt = caption;
					imgDark.hidden = false;
					imgSingle.hidden = true;
					imgSingle.removeAttribute('src');
				} else if (imgLight && imgDark && imgSingle) {
					stageEl?.classList.remove('fig-dialog-stage--adaptive');
					imgSingle.src = lightSrc;
					imgSingle.alt = caption;
					imgSingle.hidden = false;
					imgLight.hidden = true;
					imgDark.hidden = true;
					imgLight.removeAttribute('src');
					imgDark.removeAttribute('src');
				}

				figDialog.showModal();
			});
		});

		figDialog.addEventListener('close', () => {
			figDialog.returnValue = '';
		});

		bindLightDismissFallback(figDialog);
	}
}
