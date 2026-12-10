/**
 * 渐变模糊壁纸预设 + 最佳固定模糊/雾纱参数 + 外观默认值
 * 仅保留「烟霞丁香（默认）」与「竹影清雾」两套低饱和柔色预设，以及相册自定义壁纸（支持模糊 / 透明）与极简模式持久化。
 */

export const BACKGROUND_PRESETS = [
	{
		id: 'wisteria-dew',
		name: '烟霞丁香',
		preview: 'linear-gradient(135deg, #DDD5F4 0%, #F2D7E1 46%, #D5E2F6 82%, #EAE6F6 100%)',
		baseColor: '#F0EEF7',
		blobs: [
			'radial-gradient(circle, rgba(202, 188, 240, 0.88) 0%, rgba(224, 214, 248, 0.46) 54%, transparent 78%)',
			'radial-gradient(circle, rgba(240, 198, 214, 0.84) 0%, rgba(248, 220, 230, 0.40) 56%, transparent 78%)',
			'radial-gradient(circle, rgba(188, 208, 244, 0.80) 0%, rgba(218, 230, 250, 0.36) 56%, transparent 78%)',
			'radial-gradient(circle, rgba(222, 204, 238, 0.78) 0%, rgba(238, 226, 246, 0.34) 56%, transparent 78%)'
		]
	},
	{
		id: 'bamboo-mist',
		name: '竹影清雾',
		preview: 'linear-gradient(135deg, #C9E4D7 0%, #E8E9D8 48%, #CBE4E6 82%, #EAF0EA 100%)',
		baseColor: '#EDF3F0',
		blobs: [
			'radial-gradient(circle, rgba(174, 218, 196, 0.88) 0%, rgba(210, 236, 224, 0.46) 54%, transparent 78%)',
			'radial-gradient(circle, rgba(226, 224, 194, 0.82) 0%, rgba(240, 238, 220, 0.40) 56%, transparent 78%)',
			'radial-gradient(circle, rgba(176, 222, 226, 0.80) 0%, rgba(210, 238, 240, 0.36) 56%, transparent 78%)',
			'radial-gradient(circle, rgba(214, 228, 210, 0.76) 0%, rgba(234, 242, 232, 0.34) 56%, transparent 78%)'
		]
	}
];

/**
 * 经视觉调优后的最佳固定模糊与柔焦雾纱参数
 */
export const OPTIMAL_BLUR_CONFIG = {
	gradientBlurPx: 58,
	wallpaperBlurPx: 22,
	wallpaperClearPx: 0,
	gradientVeil:
		'linear-gradient(142deg, rgba(255, 255, 255, 0.30) 0%, rgba(246, 250, 255, 0.14) 52%, rgba(255, 255, 255, 0.20) 100%)',
	wallpaperBlurVeil:
		'linear-gradient(142deg, rgba(255, 255, 255, 0.34) 0%, rgba(246, 250, 255, 0.22) 52%, rgba(255, 255, 255, 0.28) 100%)',
	wallpaperClearVeil:
		'rgba(255, 255, 255, 0.06)'
};

export const DEFAULT_APPEARANCE = {
	presetId: 'wisteria-dew',
	wallpaperUrl: '',
	wallpaperStyle: 'blur', // 'blur' | 'clear'（默认模糊）
	minimalMode: false
};

export function getBackgroundPreset(presetId) {
	return (
		BACKGROUND_PRESETS.find((item) => item.id === presetId) ||
		BACKGROUND_PRESETS[0]
	);
}
