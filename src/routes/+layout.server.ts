import { env } from '$env/dynamic/private';
import { loadLandingCms } from '$lib/server/cms';
import { formatWaDigits } from '$lib/utils/whatsapp';
import type { LayoutServerLoad } from './$types';

const INTERNAL_BYPASS_PREFIXES = ['/login', '/logout', '/admin', '/clinic', '/parent'];
const VALID_GA_REGEX = /^(G|GT|AW|DC)-[A-Z0-9-]+$/i;

export const load: LayoutServerLoad = async ({ url }) => {
	const appEnv = (env.APP_ENV ?? 'development').toLowerCase();
	const launchAt = env.LAUNCH_AT ?? '2026-11-30T00:00:00+08:00';
	const launchTime = new Date(launchAt).getTime();

	const isInternalRoute = INTERNAL_BYPASS_PREFIXES.some((p) => url.pathname.startsWith(p));

	const isCountdownMode =
		!isInternalRoute &&
		appEnv === 'production' &&
		!Number.isNaN(launchTime) &&
		Date.now() < launchTime;

	const cms = await loadLandingCms();
	const clinicWaNumber = formatWaDigits(cms.footer?.whatsappDisplay || env.CLINIC_WA_NUMBER);

	let gaMeasurementId = '';
	if (!url.pathname.startsWith('/admin')) {
		const candidate = (cms.analytics?.measurementId || env.GA_MEASUREMENT_ID || '').trim();
		if (VALID_GA_REGEX.test(candidate)) {
			gaMeasurementId = candidate.toUpperCase();
		}
	}

	return {
		isCountdownMode,
		isPublicRoute: !isInternalRoute,
		launchAt,
		gaMeasurementId,
		clinicWaNumber
	};
};
