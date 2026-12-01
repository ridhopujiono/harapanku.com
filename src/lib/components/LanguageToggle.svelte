<script lang="ts">
	import { siteLang, switchSiteLanguage } from '$lib/utils/translate';
</script>

<div
	class="notranslate inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-extrabold shadow-2xs"
	translate="no"
	role="group"
	aria-label="Pilih Bahasa"
>
	<button
		type="button"
		onclick={() => switchSiteLanguage('id')}
		class="cursor-pointer rounded-full px-2.5 py-1 transition {$siteLang === 'id'
			? 'bg-brand-blue text-white shadow-2xs'
			: 'text-slate-600 hover:text-slate-900'}"
		title="Bahasa Indonesia"
	>
		ID
	</button>
	<button
		type="button"
		onclick={() => switchSiteLanguage('en')}
		class="cursor-pointer rounded-full px-2.5 py-1 transition {$siteLang === 'en'
			? 'bg-brand-blue text-white shadow-2xs'
			: 'text-slate-600 hover:text-slate-900'}"
		title="English (Auto Translate)"
	>
		EN
	</button>
</div>
