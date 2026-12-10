<template>
	<image
		class="glass-icon"
		:src="iconSrc"
		mode="aspectFit"
		:style="iconStyle"
	/>
</template>

<script setup>
import { computed } from 'vue';

/**
 * 源自 Figma 柔圆矢量图标套件（24×24 光学网格，圆角端点 stroke-linecap="round" + 圆润拐角）
 * 使用 data:image/svg+xml 承载，完整兼容 H5、Android App-Plus 与小程序端。
 */
const ICON_PATHS = {
	'chevron-down': (c) =>
		`<path d="M6.5 9.5C8.6 11.6 10.4 13.4 11.25 14.25C11.66 14.66 12.34 14.66 12.75 14.25C13.6 13.4 15.4 11.6 17.5 9.5" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
	'chevron-left': (c) =>
		`<path d="M14.75 6.5C12.65 8.6 10.85 10.4 10 11.25C9.59 11.66 9.59 12.34 10 12.75C10.85 13.6 12.65 15.4 14.75 17.5" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
	'arrow-right': (c) =>
		`<path d="M5.5 12H17.5" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/><path d="M13 7.5C14.7 9.2 16.2 10.6 17.4 11.65C17.64 11.86 17.64 12.14 17.4 12.35C16.2 13.4 14.7 14.8 13 16.5" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
	import: (c) =>
		`<path d="M12 4.75V14.25" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/><path d="M8.5 11.15C9.9 12.55 11 13.65 11.65 14.3C11.84 14.49 12.16 14.49 12.35 14.3C13 13.65 14.1 12.55 15.5 11.15" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.25 14.75V16.25C5.25 17.91 6.59 19.25 8.25 19.25H15.75C17.41 19.25 18.75 17.91 18.75 16.25V14.75" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
	refresh: (c) =>
		`<path d="M18.6 10.2C17.85 7.35 15.2 5.25 12 5.25C8.27 5.25 5.25 8.27 5.25 12C5.25 15.73 8.27 18.75 12 18.75C14.85 18.75 17.28 16.99 18.28 14.5" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/><path d="M18.85 6.45V10.45H14.85" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
	help: (c) =>
		`<path d="M9.35 9.15C9.7 7.6 10.9 6.65 12.4 6.65C14.1 6.65 15.3 7.7 15.3 9.2C15.3 10.65 14.25 11.35 13.15 12C12.35 12.48 12 12.92 12 13.85V14.2" stroke="${c}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 18.7C12.6627 18.7 13.2 18.1627 13.2 17.5C13.2 16.8373 12.6627 16.3 12 16.3C11.3372 16.3 10.8 16.8373 10.8 17.5C10.8 18.1627 11.3372 18.7 12 18.7Z" fill="${c}"/>`,
	close: (c) =>
		`<path d="M7.5 7.5L16.5 16.5" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M16.5 7.5L7.5 16.5" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
	plus: (c) =>
		`<path d="M12 5.75V18.25" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M5.75 12H18.25" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
	palette: (c) =>
		`<path d="M12 4.5C7.86 4.5 4.5 7.86 4.5 12C4.5 16.14 7.86 19.5 12 19.5C13.2 19.5 14 18.7 14 17.65C14 17.15 13.8 16.7 13.5 16.35C13.2 16 13.05 15.6 13.05 15.1C13.05 14.15 13.82 13.4 14.78 13.4H16.2C18.02 13.4 19.5 11.92 19.5 10.1C19.5 6.95 16.14 4.5 12 4.5Z" stroke="${c}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.6" cy="10.8" r="1.1" fill="${c}"/><circle cx="11.4" cy="8.3" r="1.1" fill="${c}"/><circle cx="14.8" cy="9.4" r="1.1" fill="${c}"/>`,
	edit: (c) =>
		`<path d="M15.4 5.35C16.18 4.57 17.45 4.57 18.23 5.35L18.65 5.77C19.43 6.55 19.43 7.82 18.65 8.6L10.2 17.05C9.84 17.41 9.39 17.66 8.9 17.78L5.85 18.5C5.53 18.58 5.24 18.29 5.32 17.97L6.04 14.92C6.16 14.43 6.41 13.98 6.77 13.62L15.4 5.35Z" stroke="${c}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 7.15L16.85 10.4" stroke="${c}" stroke-width="2.0" stroke-linecap="round"/>`,
	trash: (c) =>
		`<path d="M5.5 7.5H18.5" stroke="${c}" stroke-width="2.0" stroke-linecap="round"/><path d="M9.5 4.75H14.5" stroke="${c}" stroke-width="2.0" stroke-linecap="round"/><path d="M7.25 7.5L8.05 17.15C8.16 18.48 9.27 19.5 10.6 19.5H13.4C14.73 19.5 15.84 18.48 15.95 17.15L16.75 7.5" stroke="${c}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 11.25V15.75" stroke="${c}" stroke-width="2.0" stroke-linecap="round"/><path d="M13.5 11.25V15.75" stroke="${c}" stroke-width="2.0" stroke-linecap="round"/>`,
	image: (c) =>
		`<rect x="4.5" y="5.5" width="15" height="13" rx="3.2" stroke="${c}" stroke-width="2.0"/><circle cx="9.2" cy="9.8" r="1.35" fill="${c}"/><path d="M5.8 16.5L10.2 12.4C10.8 11.84 11.72 11.86 12.3 12.44L14.2 14.34L15.65 12.95C16.22 12.4 17.12 12.42 17.67 12.99L19.1 14.5" stroke="${c}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>`,
	check: (c) =>
		`<path d="M6.25 12.4C8 14.15 9.35 15.5 10.15 16.3C10.5 16.65 11.06 16.64 11.4 16.28C13.15 14.42 15.4 12.02 18 9.25" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`
};

const props = defineProps({
	name: {
		type: String,
		required: true
	},
	size: {
		type: [Number, String],
		default: 32
	},
	color: {
		type: String,
		default: '#2D3B4C'
	}
});

const iconSrc = computed(() => {
	const builder = ICON_PATHS[props.name] || ICON_PATHS['chevron-down'];
	const svg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${builder(props.color)}</svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
});

const iconStyle = computed(() => {
	const dim = typeof props.size === 'number' ? `${props.size}rpx` : String(props.size);
	return {
		width: dim,
		height: dim
	};
});
</script>

<style lang="scss" scoped>
.glass-icon {
	display: block;
	flex-shrink: 0;
}
</style>
