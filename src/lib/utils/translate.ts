import { writable } from 'svelte/store';

export type SiteLang = 'id' | 'en';

export const siteLang = writable<SiteLang>('id');

export function readStoredLang(): SiteLang {
	if (typeof document === 'undefined') return 'id';
	const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
	if (match && /\/id\/en$/i.test(decodeURIComponent(match[1]))) {
		return 'en';
	}
	try {
		if (window.localStorage.getItem('harapanku_lang') === 'en') {
			return 'en';
		}
	} catch {
		// ignore storage errors
	}
	return 'id';
}

export function protectMaterialIcons(root: ParentNode = document): void {
	if (typeof document === 'undefined') return;
	const icons = root.querySelectorAll('.material-symbols-outlined');
	icons.forEach((el) => {
		el.classList.add('notranslate');
		el.setAttribute('translate', 'no');
	});
}

let isRestoringBrand = false;

export function restoreBrandNameInDocument(): void {
	if (typeof document === 'undefined' || isRestoringBrand) return;
	if (readStoredLang() !== 'en') return;

	isRestoringBrand = true;
	try {
		const replaceBrand = (text: string) =>
			text.replace(/\bmy\s+hope\b/gi, (m) => (m === m.toUpperCase() ? 'HARAPANKU' : 'Harapanku'));

		if (/\bmy\s+hope\b/i.test(document.title)) {
			document.title = replaceBrand(document.title);
		}

		const fonts = document.querySelectorAll('font');
		fonts.forEach((fontEl) => {
			const walker = document.createTreeWalker(fontEl, NodeFilter.SHOW_TEXT);
			let node = walker.nextNode();
			while (node) {
				if (node.nodeValue && /\bmy\s+hope\b/i.test(node.nodeValue)) {
					node.nodeValue = replaceBrand(node.nodeValue);
				}
				node = walker.nextNode();
			}
		});
	} finally {
		isRestoringBrand = false;
	}
}

function setGoogTransCookie(lang: SiteLang): void {
	if (typeof document === 'undefined') return;
	const host = window.location.hostname;

	if (lang === 'en') {
		document.cookie = 'googtrans=/id/en; path=/; max-age=2592000; SameSite=Lax';
		if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
			document.cookie = `googtrans=/id/en; path=/; domain=.${host}; max-age=2592000; SameSite=Lax`;
		}
		try {
			window.localStorage.setItem('harapanku_lang', 'en');
		} catch {
			// ignore
		}
	} else {
		document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
		if (host) {
			document.cookie = `googtrans=; path=/; domain=${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
			document.cookie = `googtrans=; path=/; domain=.${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
		}
		try {
			window.localStorage.setItem('harapanku_lang', 'id');
		} catch {
			// ignore
		}
	}
}

export function loadGoogleTranslateScript(): void {
	if (typeof window === 'undefined' || typeof document === 'undefined') return;
	protectMaterialIcons(document);

	const win = window as unknown as {
		google?: {
			translate?: {
				TranslateElement?: new (
					opts: {
						pageLanguage: string;
						includedLanguages?: string;
						autoDisplay?: boolean;
					},
					elId: string
				) => unknown;
			};
		};
		googleTranslateElementInit?: () => void;
	};

	if (!win.googleTranslateElementInit) {
		win.googleTranslateElementInit = () => {
			protectMaterialIcons(document);
			const el = document.getElementById('google_translate_element');
			if (!el || !win.google?.translate?.TranslateElement) return;
			el.innerHTML = '';
			new win.google.translate.TranslateElement(
				{
					pageLanguage: 'id',
					includedLanguages: 'en,id',
					autoDisplay: false
				},
				'google_translate_element'
			);
		};
	}

	const existing = document.getElementById('google-translate-script');
	if (!existing) {
		const script = document.createElement('script');
		script.id = 'google-translate-script';
		script.async = true;
		script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
		document.head.appendChild(script);
	} else if (win.google?.translate?.TranslateElement) {
		const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
		if (combo && combo.value !== 'en') {
			combo.value = 'en';
			combo.dispatchEvent(new Event('change'));
		}
	}
}

export function switchSiteLanguage(lang: SiteLang): void {
	if (typeof window === 'undefined') return;
	const current = readStoredLang();
	if (current === lang) return;

	setGoogTransCookie(lang);
	siteLang.set(lang);

	if (lang === 'en') {
		protectMaterialIcons(document);
		const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
		if (combo) {
			combo.value = 'en';
			combo.dispatchEvent(new Event('change'));
		} else {
			loadGoogleTranslateScript();
		}
		setTimeout(restoreBrandNameInDocument, 200);
		setTimeout(restoreBrandNameInDocument, 700);
		setTimeout(restoreBrandNameInDocument, 1400);
	} else {
		// Restore clean original Indonesian DOM without leftover translation tags
		window.location.reload();
	}
}
