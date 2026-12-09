export const DEFAULT_CLINIC_WA_DIGITS = '6285248282929';

export function formatWaDigits(raw: string | null | undefined, fallback = DEFAULT_CLINIC_WA_DIGITS): string {
	const digits = (raw ?? '').replace(/\D/g, '');
	if (!digits) return fallback;
	if (digits.startsWith('0')) {
		return '62' + digits.slice(1);
	}
	if (digits.startsWith('8')) {
		return '62' + digits;
	}
	return digits;
}

export function buildWaUrl(rawNumber: string | null | undefined, text?: string): string {
	const digits = formatWaDigits(rawNumber);
	return text
		? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
		: `https://wa.me/${digits}`;
}
