/**
 * 「流光磨砂玻璃 · 轻拟物玻璃拟态」低饱和柔色四层标准化色板
 *
 * 四层结构规范（左上光源 ~135deg · 低饱和柔色）：
 * - Layer 1 基底磨砂层（baseBg + borderTopLeft/borderBottomRight + outerShadow）
 * - Layer 2 流光折射层（iridescence）
 * - Layer 3 高光倒角层（specularSheen + innerBevel）
 * - Layer 4 内容承载层（titleColor / subColor / accentDot / badge*）
 */

const SHARED_SPECULAR_SHEEN =
	'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.18) 28%, rgba(255, 255, 255, 0.0) 56%, rgba(255, 255, 255, 0.08) 100%)';

const SHARED_BORDER_TL = 'rgba(255, 255, 255, 0.90)';
const SHARED_BADGE_BORDER = 'rgba(255, 255, 255, 0.90)';

export const IRIDESCENT_GLASS_PALETTES = [
	{
		id: 'frost-blue',
		name: '晴雾冰蓝',
		baseBg:
			'linear-gradient(138deg, rgba(242, 248, 255, 0.64) 0%, rgba(219, 234, 248, 0.48) 55%, rgba(210, 226, 245, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(148, 178, 206, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(114, 146, 178, 0.15), 1rpx 2rpx 5rpx rgba(114, 146, 178, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.62) 0%, rgba(226, 242, 255, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(176, 198, 232, 0.42) 0%, rgba(196, 192, 228, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(208, 232, 248, 0.14) 0%, rgba(224, 214, 244, 0.22) 52%, rgba(188, 220, 238, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(142, 174, 204, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#1E2D3D',
		subColor: '#4C6278',
		accentDot: '#7CA4C8',
		badgeBg: 'rgba(255, 255, 255, 0.72)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#3A5875'
	},
	{
		id: 'mist-sage',
		name: '月白松青',
		baseBg:
			'linear-gradient(138deg, rgba(242, 250, 246, 0.64) 0%, rgba(220, 238, 229, 0.48) 55%, rgba(210, 232, 224, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(146, 184, 166, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(114, 152, 134, 0.14), 1rpx 2rpx 5rpx rgba(114, 152, 134, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.62) 0%, rgba(232, 248, 240, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(168, 210, 192, 0.42) 0%, rgba(186, 216, 218, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(206, 236, 222, 0.14) 0%, rgba(214, 236, 238, 0.22) 52%, rgba(196, 228, 210, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(138, 178, 158, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#1E332B',
		subColor: '#4B695D',
		accentDot: '#7AA994',
		badgeBg: 'rgba(255, 255, 255, 0.72)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#395E4F'
	},
	{
		id: 'haze-lilac',
		name: '烟霞淡紫',
		baseBg:
			'linear-gradient(138deg, rgba(247, 244, 254, 0.64) 0%, rgba(232, 225, 247, 0.48) 55%, rgba(224, 218, 244, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(168, 156, 202, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(134, 122, 172, 0.14), 1rpx 2rpx 5rpx rgba(134, 122, 172, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.62) 0%, rgba(240, 235, 255, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(196, 182, 226, 0.42) 0%, rgba(186, 206, 234, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(224, 214, 246, 0.14) 0%, rgba(212, 226, 248, 0.22) 52%, rgba(236, 214, 234, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(162, 150, 198, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#2B253D',
		subColor: '#5B5373',
		accentDot: '#9B8CC2',
		badgeBg: 'rgba(255, 255, 255, 0.72)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#4F446E'
	},
	{
		id: 'dew-rose',
		name: '朝露藕粉',
		baseBg:
			'linear-gradient(138deg, rgba(253, 246, 247, 0.64) 0%, rgba(244, 228, 231, 0.48) 55%, rgba(240, 222, 228, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(202, 162, 170, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(168, 128, 136, 0.14), 1rpx 2rpx 5rpx rgba(168, 128, 136, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.64) 0%, rgba(252, 238, 240, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(224, 186, 196, 0.42) 0%, rgba(212, 192, 218, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(246, 222, 228, 0.14) 0%, rgba(246, 230, 220, 0.22) 52%, rgba(232, 210, 226, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(196, 156, 166, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#3B252C',
		subColor: '#73535D',
		accentDot: '#C28F9B',
		badgeBg: 'rgba(255, 255, 255, 0.74)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#6A4450'
	},
	{
		id: 'silk-apricot',
		name: '暖雾杏米',
		baseBg:
			'linear-gradient(138deg, rgba(252, 249, 242, 0.64) 0%, rgba(242, 235, 220, 0.48) 55%, rgba(237, 228, 212, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(196, 178, 148, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(158, 142, 114, 0.14), 1rpx 2rpx 5rpx rgba(158, 142, 114, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.64) 0%, rgba(252, 246, 232, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(218, 198, 168, 0.42) 0%, rgba(228, 202, 194, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(244, 234, 212, 0.14) 0%, rgba(246, 228, 222, 0.22) 52%, rgba(228, 232, 214, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(190, 172, 142, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#362E22',
		subColor: '#6D604D',
		accentDot: '#B8A07A',
		badgeBg: 'rgba(255, 255, 255, 0.74)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#65553C'
	},
	{
		id: 'sea-salt',
		name: '微澜海盐',
		baseBg:
			'linear-gradient(138deg, rgba(240, 250, 250, 0.64) 0%, rgba(216, 238, 238, 0.48) 55%, rgba(208, 232, 235, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(138, 182, 184, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(106, 150, 154, 0.14), 1rpx 2rpx 5rpx rgba(106, 150, 154, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.62) 0%, rgba(228, 248, 248, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(162, 208, 210, 0.42) 0%, rgba(178, 206, 228, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(202, 236, 236, 0.14) 0%, rgba(208, 228, 246, 0.22) 52%, rgba(196, 234, 226, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(132, 176, 178, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#1B3234',
		subColor: '#48686B',
		accentDot: '#74A8AC',
		badgeBg: 'rgba(255, 255, 255, 0.72)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#355D61'
	},
	{
		id: 'soft-peach',
		name: '柔光蜜柚',
		baseBg:
			'linear-gradient(138deg, rgba(253, 247, 242, 0.64) 0%, rgba(246, 231, 219, 0.48) 55%, rgba(242, 224, 212, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(206, 170, 144, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(168, 134, 110, 0.14), 1rpx 2rpx 5rpx rgba(168, 134, 110, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.64) 0%, rgba(252, 242, 232, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(226, 192, 166, 0.42) 0%, rgba(226, 188, 194, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(248, 230, 214, 0.14) 0%, rgba(246, 224, 228, 0.22) 52%, rgba(244, 234, 210, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(198, 164, 138, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#3A2B20',
		subColor: '#735B49',
		accentDot: '#C29879',
		badgeBg: 'rgba(255, 255, 255, 0.74)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#6A4E3A'
	},
	{
		id: 'cloud-slate',
		name: '远山雾灰',
		baseBg:
			'linear-gradient(138deg, rgba(245, 247, 252, 0.64) 0%, rgba(227, 232, 242, 0.48) 55%, rgba(220, 226, 238, 0.54) 100%)',
		borderTopLeft: SHARED_BORDER_TL,
		borderBottomRight: 'rgba(156, 168, 190, 0.34)',
		outerShadow:
			'3rpx 8rpx 18rpx rgba(118, 130, 154, 0.14), 1rpx 2rpx 5rpx rgba(118, 130, 154, 0.07)',
		iridescence:
			'radial-gradient(ellipse 74% 58% at 12% 10%, rgba(255, 255, 255, 0.64) 0%, rgba(238, 242, 250, 0.24) 45%, transparent 75%), radial-gradient(circle at 88% 90%, rgba(186, 196, 216, 0.42) 0%, rgba(196, 190, 216, 0.18) 42%, transparent 72%), linear-gradient(128deg, rgba(218, 226, 240, 0.14) 0%, rgba(226, 222, 242, 0.22) 52%, rgba(210, 226, 236, 0.18) 100%)',
		specularSheen: SHARED_SPECULAR_SHEEN,
		innerBevel:
			'inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88), inset -1px -1px 0 rgba(150, 162, 184, 0.24), inset 0 3rpx 10rpx rgba(255, 255, 255, 0.36)',
		titleColor: '#252E3A',
		subColor: '#546072',
		accentDot: '#8C9AB2',
		badgeBg: 'rgba(255, 255, 255, 0.72)',
		badgeBorder: SHARED_BADGE_BORDER,
		badgeText: '#495568'
	}
];

/**
 * [非本周] 课程使用的强化冷灰哑光磨砂配色（无彩色流光、搭配细虚线边框与降透明度）
 */
export const INACTIVE_GLASS_PALETTE = {
	id: 'inactive-frost',
	name: '哑光冷灰磨砂',
	baseBg:
		'linear-gradient(140deg, rgba(208, 214, 222, 0.58) 0%, rgba(190, 198, 208, 0.50) 100%)',
	borderTopLeft: 'rgba(130, 142, 158, 0.58)',
	borderBottomRight: 'rgba(130, 142, 158, 0.58)',
	outerShadow: 'none',
	iridescence: 'none',
	specularSheen:
		'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, transparent 46%)',
	innerBevel: 'inset 1px 1px 0 rgba(255, 255, 255, 0.28)',
	titleColor: '#5A6472',
	subColor: '#6C7684',
	accentDot: '#9AA4B2',
	badgeBg: 'rgba(216, 221, 228, 0.76)',
	badgeBorder: 'rgba(140, 150, 165, 0.44)',
	badgeText: '#5A6472'
};

/**
 * 生成第一层（基底磨砂层）的标准内联样式对象
 */
export function buildGlassCardBaseStyle(palette) {
	const p = palette || INACTIVE_GLASS_PALETTE;
	return {
		backgroundImage: p.baseBg,
		borderTopColor: p.borderTopLeft,
		borderLeftColor: p.borderTopLeft,
		borderRightColor: p.borderBottomRight,
		borderBottomColor: p.borderBottomRight,
		boxShadow: p.outerShadow
	};
}

/**
 * 按课程名确定性映射低饱和柔色流光玻璃色系（同名课程始终保持同色）
 */
export function getCoursePalette(courseName = '', explicitIndex) {
	if (
		typeof explicitIndex === 'number' &&
		explicitIndex >= 0 &&
		explicitIndex < IRIDESCENT_GLASS_PALETTES.length
	) {
		return IRIDESCENT_GLASS_PALETTES[explicitIndex];
	}
	const key = String(courseName).trim();
	let hash = 0;
	for (let i = 0; i < key.length; i++) {
		hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
	}
	return IRIDESCENT_GLASS_PALETTES[hash % IRIDESCENT_GLASS_PALETTES.length];
}
