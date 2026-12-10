<script>
export default {
	onLaunch() {
		// #ifdef APP-PLUS
		// 适配浅色柔雾毛玻璃顶部，状态栏图标设为深色
		plus.navigator.setStatusBarStyle('dark');
		// #endif
	}
};
</script>

<style lang="scss">
page {
	background-color: #F0EEF7;
	color: #222B36;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
	-webkit-font-smoothing: antialiased;
	box-sizing: border-box;
}

view,
text,
scroll-view,
button,
input,
textarea,
picker,
image,
label,
form {
	box-sizing: border-box;
}

button::after {
	border: none;
}

/* 全局默认渐变模糊画布：烟霞丁香默认低饱和柔色基底 */
.glass-canvas-bg {
	position: relative;
	background-color: #F0EEF7;
	background-image:
		radial-gradient(ellipse 76% 58% at 10% 8%, rgba(202, 188, 240, 0.72) 0%, rgba(226, 218, 248, 0.36) 44%, transparent 78%),
		radial-gradient(circle at 88% 14%, rgba(240, 198, 214, 0.66) 0%, rgba(248, 220, 230, 0.24) 42%, transparent 72%),
		radial-gradient(circle at 14% 64%, rgba(188, 208, 244, 0.60) 0%, rgba(218, 230, 250, 0.22) 44%, transparent 72%),
		radial-gradient(circle at 86% 78%, rgba(222, 204, 238, 0.58) 0%, rgba(238, 226, 246, 0.20) 44%, transparent 74%),
		linear-gradient(145deg, #F3F0FA 0%, #EFEAF6 46%, #ECF0F9 100%);
}

/* 默认高斯模糊渐变氛围背景层（开启 GPU 层缓存，避免滑动重绘卡顿） */
.ambient-blur-backdrop {
	position: fixed;
	inset: 0;
	z-index: 0;
	pointer-events: none;
	overflow: hidden;
	contain: strict;
}

.ambient-mesh-layer {
	position: absolute;
	inset: -110rpx;
	filter: blur(58px);
	-webkit-filter: blur(58px);
	transform: translateZ(0);
}

.ambient-blob {
	position: absolute;
	border-radius: 999rpx;
}

.blob-glacier {
	top: -60rpx;
	left: -80rpx;
	width: 580rpx;
	height: 540rpx;
	background: radial-gradient(circle, rgba(202, 188, 240, 0.88) 0%, rgba(224, 214, 248, 0.46) 54%, transparent 78%);
}

.blob-lilac {
	top: 40rpx;
	right: -110rpx;
	width: 560rpx;
	height: 560rpx;
	background: radial-gradient(circle, rgba(240, 198, 214, 0.84) 0%, rgba(248, 220, 230, 0.40) 56%, transparent 78%);
}

.blob-mint {
	bottom: 140rpx;
	left: -100rpx;
	width: 560rpx;
	height: 560rpx;
	background: radial-gradient(circle, rgba(188, 208, 244, 0.80) 0%, rgba(218, 230, 250, 0.36) 56%, transparent 78%);
}

.blob-rose {
	bottom: -100rpx;
	right: -80rpx;
	width: 580rpx;
	height: 580rpx;
	background: radial-gradient(circle, rgba(222, 204, 238, 0.78) 0%, rgba(238, 226, 246, 0.34) 56%, transparent 78%);
}

/* 顶部柔和柔焦雾纱（支持模糊 ↔ 透明平滑过渡） */
.ambient-frost-veil {
	position: absolute;
	inset: 0;
	transition: background 0.30s ease;
	background: linear-gradient(
		142deg,
		rgba(255, 255, 255, 0.30) 0%,
		rgba(246, 250, 255, 0.14) 52%,
		rgba(255, 255, 255, 0.20) 100%
	);
}
</style>
