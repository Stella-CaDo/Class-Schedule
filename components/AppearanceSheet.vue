<template>
	<view
		v-if="rendered"
		class="sheet-mask"
		:class="{ 'is-open': isOpen, 'is-dragging': isDraggingSheet }"
		:style="maskStyle"
		@tap="requestClose"
		@touchmove.stop.prevent
	>
		<view
			class="sheet-card"
			:class="{ 'is-open': isOpen, 'is-dragging': isDraggingSheet }"
			:style="cardDragStyle"
			@tap.stop
			@touchstart="onSheetTouchStart"
			@touchmove="onSheetTouchMove"
			@touchend="onSheetTouchEnd"
			@touchcancel="onSheetTouchEnd"
		>
			<!-- 顶部下拉手势横杠热区 -->
			<view class="sheet-handle-zone">
				<view class="sheet-handle"></view>
			</view>

			<!-- 顶栏 -->
			<view class="sheet-header">
				<text class="sheet-title">背景外观</text>
				<view class="close-btn" @tap="requestClose">
					<GlassIcon name="close" :size="26" color="#48586B" />
				</view>
			</view>

			<view class="sheet-body">
				<!-- 1. 两套默认渐变模糊预设：烟霞丁香 / 竹影清雾 -->
				<view class="section">
					<text class="section-title">默认渐变模糊</text>
					<view class="preset-grid-2">
						<view
							v-for="item in presets"
							:key="item.id"
							class="preset-card"
							:class="{
								'is-selected': !appearance.wallpaperUrl && appearance.presetId === item.id
							}"
							@tap="onSelectPreset(item.id)"
						>
							<view class="preset-swatch" :style="{ backgroundImage: item.preview }">
								<view
									v-if="!appearance.wallpaperUrl && appearance.presetId === item.id"
									class="preset-check"
								>
									<GlassIcon name="check" :size="22" color="#243548" />
								</view>
							</view>
							<text class="preset-name">{{ item.name }}</text>
						</view>
					</view>
				</view>

				<!-- 2. 相册自定义壁纸 + 磁吸拖动「模糊 / 透明」滑块 -->
				<view class="section wallpaper-box">
					<view class="wallpaper-top-row">
						<view class="section-meta">
							<text class="section-title">相册自定义壁纸</text>
							<text class="section-hint">选一张喜欢的图片，默认是模糊效果</text>
						</view>
						<view class="wallpaper-actions">
							<view
								v-if="appearance.wallpaperUrl"
								class="ghost-pill"
								@tap="onClearWallpaper"
							>
								<text class="ghost-pill-text">恢复默认</text>
							</view>
							<view class="action-pill" @tap="onChooseWallpaper">
								<GlassIcon name="image" :size="26" color="#2B3E54" />
								<text class="action-pill-text">
									{{ appearance.wallpaperUrl ? '更换' : '选相册图' }}
								</text>
							</view>
						</view>
					</view>

					<!-- 磁吸拖动分段滑块：模糊（默认）/ 透明 -->
					<view class="wallpaper-mode-row">
						<text class="mode-label">背景效果</text>
						<view
							id="wallpaperModeTrack"
							class="mode-segment"
							@touchstart.stop="onModeTouchStart"
							@touchmove.stop.prevent="onModeTouchMove"
							@touchend.stop="onModeTouchEnd"
							@touchcancel.stop="onModeTouchEnd"
						>
							<!-- 实体毛玻璃磁吸滑块 -->
							<view
								class="mode-slider-wrap"
								:class="{ 'is-dragging': isDraggingMode }"
								:style="modeSliderStyle"
							>
								<view
									class="mode-slider-pill"
									:class="{
										'is-dragging-pill': isDraggingMode,
										'is-snapping-pill': isSnappingMode
									}"
								></view>
							</view>

							<view
								class="mode-option"
								:class="{ 'is-active': previewMode === 'blur' }"
								@tap.stop="onSelectWallpaperStyle('blur')"
							>
								<text class="mode-option-text">模糊</text>
							</view>
							<view
								class="mode-option"
								:class="{ 'is-active': previewMode === 'clear' }"
								@tap.stop="onSelectWallpaperStyle('clear')"
							>
								<text class="mode-option-text">透明</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, watch, getCurrentInstance, onBeforeUnmount } from 'vue';
import { BACKGROUND_PRESETS } from '@/config/appearance.js';
import GlassIcon from '@/components/GlassIcon.vue';

const props = defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	appearance: {
		type: Object,
		required: true
	}
});

const emit = defineEmits(['close', 'update']);

const instance = getCurrentInstance();
const presets = BACKGROUND_PRESETS;

// 外观抽屉进出场 + 顶部横杠下拉关闭手势状态
const rendered = ref(false);
const isOpen = ref(false);
const isDraggingSheet = ref(false);
const dragOffsetY = ref(0);
let sheetStartY = 0;
let sheetStartTime = 0;
let sheetAnimTimer = null;

// 「模糊 / 透明」磁吸拖动滑块状态（0 = 模糊，1 = 透明）
const isDraggingMode = ref(false);
const isSnappingMode = ref(false);
const modeProgress = ref(0); // [0, 1]
let modeTrackRect = { left: 0, width: 112 };
let modeStartX = 0;
let modeStartTime = 0;
let modeStartProgress = 0;
let modeMoved = false;
let lastMagneticSide = 'blur';
let modeSnapTimer = null;

const currentMode = computed(() =>
	props.appearance.wallpaperStyle === 'clear' ? 'clear' : 'blur'
);

watch(
	() => currentMode.value,
	(val) => {
		if (!isDraggingMode.value) {
			modeProgress.value = val === 'clear' ? 1 : 0;
			lastMagneticSide = val;
		}
	},
	{ immediate: true }
);

watch(
	() => props.visible,
	(val) => {
		if (sheetAnimTimer) {
			clearTimeout(sheetAnimTimer);
			sheetAnimTimer = null;
		}
		if (val) {
			rendered.value = true;
			isDraggingSheet.value = false;
			dragOffsetY.value = 0;
			modeProgress.value = currentMode.value === 'clear' ? 1 : 0;
			lastMagneticSide = currentMode.value;
			sheetAnimTimer = setTimeout(() => {
				isOpen.value = true;
				sheetAnimTimer = null;
			}, 24);
		} else {
			isOpen.value = false;
			isDraggingSheet.value = false;
			dragOffsetY.value = 0;
			sheetAnimTimer = setTimeout(() => {
				rendered.value = false;
				sheetAnimTimer = null;
			}, 260);
		}
	},
	{ immediate: true }
);

onBeforeUnmount(() => {
	if (sheetAnimTimer) clearTimeout(sheetAnimTimer);
	if (modeSnapTimer) clearTimeout(modeSnapTimer);
});

const maskStyle = computed(() => {
	if (!isDraggingSheet.value || dragOffsetY.value <= 0) return {};
	const progress = Math.min(1, dragOffsetY.value / 260);
	const alpha = Math.max(0.02, 0.22 * (1 - progress));
	return {
		background: `rgba(30, 42, 58, ${alpha.toFixed(3)})`
	};
});

const cardDragStyle = computed(() => {
	if (!isDraggingSheet.value) return {};
	return {
		transform: `translate3d(0, ${dragOffsetY.value}px, 0)`
	};
});

// 实时反白文字预览（拖过中线 0.5 瞬间磁吸反色）
const previewMode = computed(() => {
	if (isDraggingMode.value) {
		return modeProgress.value >= 0.5 ? 'clear' : 'blur';
	}
	return currentMode.value;
});

// 滑块位移（0% -> 100%，对应左右两半轨道）
const modeSliderStyle = computed(() => ({
	transform: `translate3d(${(modeProgress.value * 100).toFixed(2)}%, 0, 0)`
}));

function triggerLightHaptic() {
	try {
		uni.vibrateShort({ type: 'light' });
	} catch (e) {}
}

function triggerModeSnapBounce() {
	if (modeSnapTimer) clearTimeout(modeSnapTimer);
	isSnappingMode.value = true;
	modeSnapTimer = setTimeout(() => {
		isSnappingMode.value = false;
		modeSnapTimer = null;
	}, 220);
}

/**
 * 磁吸曲线：靠近两端（0 或 1）产生柔和磁阻，跨过中线 0.5 后顺势向另一侧吸附
 */
function applyMagneticPull(raw) {
	const clamped = Math.min(1, Math.max(0, raw));
	// S 型微磁吸权重：略微偏向最近的一端，但保持跟手顺滑
	if (clamped < 0.5) {
		const t = clamped * 2;
		return 0.5 * (t * 0.72 + t * t * 0.28);
	}
	const t = (1 - clamped) * 2;
	return 1 - 0.5 * (t * 0.72 + t * t * 0.28);
}

function measureModeTrack() {
	const proxy = instance && instance.proxy;
	const query = proxy ? uni.createSelectorQuery().in(proxy) : uni.createSelectorQuery();
	query
		.select('#wallpaperModeTrack')
		.boundingClientRect((rect) => {
			if (rect && rect.width > 40) {
				modeTrackRect = { left: rect.left, width: rect.width };
			}
		})
		.exec();
}

function onModeTouchStart(e) {
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	modeStartX = touch.clientX;
	modeStartTime = Date.now();
	modeStartProgress = currentMode.value === 'clear' ? 1 : 0;
	modeMoved = false;
	lastMagneticSide = currentMode.value;
	measureModeTrack();
}

function onModeTouchMove(e) {
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	const dx = touch.clientX - modeStartX;
	if (!modeMoved && Math.abs(dx) > 4) {
		modeMoved = true;
		isDraggingMode.value = true;
	}
	if (!isDraggingMode.value) return;

	const travel = Math.max(48, modeTrackRect.width / 2);
	const rawProgress = modeStartProgress + dx / travel;
	const magnetic = applyMagneticPull(rawProgress);
	modeProgress.value = magnetic;

	const hoveredSide = magnetic >= 0.5 ? 'clear' : 'blur';
	if (hoveredSide !== lastMagneticSide) {
		lastMagneticSide = hoveredSide;
		triggerLightHaptic();
	}
}

function onModeTouchEnd(e) {
	if (!isDraggingMode.value) return;
	const touch = e && e.changedTouches && e.changedTouches[0];
	const dx = touch ? touch.clientX - modeStartX : 0;
	const elapsed = Math.max(1, Date.now() - modeStartTime);
	const velocity = dx / elapsed;

	let target = modeProgress.value >= 0.5 ? 'clear' : 'blur';
	if (Math.abs(velocity) > 0.35 && Math.abs(dx) > 14) {
		target = velocity > 0 ? 'clear' : 'blur';
	}

	isDraggingMode.value = false;
	modeMoved = false;
	modeProgress.value = target === 'clear' ? 1 : 0;
	triggerModeSnapBounce();

	if (target !== currentMode.value) {
		triggerLightHaptic();
		patchAppearance({ wallpaperStyle: target });
	}
}

function onSelectWallpaperStyle(styleVal) {
	if (styleVal === currentMode.value) return;
	modeProgress.value = styleVal === 'clear' ? 1 : 0;
	triggerModeSnapBounce();
	triggerLightHaptic();
	patchAppearance({ wallpaperStyle: styleVal });
}

function onSheetTouchStart(e) {
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	sheetStartY = touch.clientY;
	sheetStartTime = Date.now();
	dragOffsetY.value = 0;
}

function onSheetTouchMove(e) {
	if (isDraggingMode.value) return;
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	const dy = touch.clientY - sheetStartY;
	if (dy > 4) {
		isDraggingSheet.value = true;
		dragOffsetY.value = dy;
	} else if (isDraggingSheet.value) {
		dragOffsetY.value = 0;
	}
}

function onSheetTouchEnd() {
	if (!isDraggingSheet.value) return;
	const dy = dragOffsetY.value;
	const elapsed = Math.max(1, Date.now() - sheetStartTime);
	const velocity = dy / elapsed;

	isDraggingSheet.value = false;
	if (dy > 76 || (dy > 32 && velocity > 0.45)) {
		requestClose();
	} else {
		dragOffsetY.value = 0;
	}
}

function patchAppearance(patch) {
	emit('update', {
		...props.appearance,
		...patch
	});
}

function onSelectPreset(presetId) {
	patchAppearance({
		presetId,
		wallpaperUrl: ''
	});
}

function onChooseWallpaper() {
	uni.chooseImage({
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album'],
		success: (res) => {
			const tempPath =
				res && Array.isArray(res.tempFilePaths) && res.tempFilePaths[0];
			if (!tempPath) return;

			// #ifdef APP-PLUS
			uni.saveFile({
				tempFilePath: tempPath,
				success: (saved) => {
					patchAppearance({
						wallpaperUrl: saved.savedFilePath || tempPath,
						wallpaperStyle: props.appearance.wallpaperStyle || 'blur'
					});
					uni.showToast({ title: '壁纸已更新', icon: 'none' });
				},
				fail: () => {
					patchAppearance({
						wallpaperUrl: tempPath,
						wallpaperStyle: props.appearance.wallpaperStyle || 'blur'
					});
				}
			});
			// #endif

			// #ifndef APP-PLUS
			patchAppearance({
				wallpaperUrl: tempPath,
				wallpaperStyle: props.appearance.wallpaperStyle || 'blur'
			});
			uni.showToast({ title: '壁纸已应用', icon: 'none' });
			// #endif
		}
	});
}

function onClearWallpaper() {
	patchAppearance({
		wallpaperUrl: ''
	});
	uni.showToast({ title: '已恢复默认渐变', icon: 'none' });
}

function requestClose() {
	emit('close');
}
</script>

<style lang="scss" scoped>
.sheet-mask {
	position: fixed;
	inset: 0;
	z-index: 1002;
	background: rgba(30, 42, 58, 0);
	-webkit-backdrop-filter: blur(0px);
	backdrop-filter: blur(0px);
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	transition: background 0.24s ease, backdrop-filter 0.24s ease, -webkit-backdrop-filter 0.24s ease;

	&.is-open {
		background: rgba(30, 42, 58, 0.22);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
	}

	&.is-dragging {
		transition: none;
	}
}

.sheet-card {
	width: 100%;
	background: linear-gradient(
		148deg,
		rgba(255, 255, 255, 0.88) 0%,
		rgba(241, 247, 254, 0.76) 100%
	);
	-webkit-backdrop-filter: blur(28px) saturate(148%);
	backdrop-filter: blur(28px) saturate(148%);
	border-top-left-radius: 40rpx;
	border-top-right-radius: 40rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	box-shadow:
		inset 0 1.5px 0 rgba(255, 255, 255, 0.92),
		0 -16rpx 46rpx rgba(76, 98, 128, 0.16);
	padding: 0 30rpx calc(32rpx + env(safe-area-inset-bottom));
	display: flex;
	flex-direction: column;
	transform: translate3d(0, 100%, 0);
	will-change: transform;
	transition: transform 0.30s cubic-bezier(0.22, 1, 0.36, 1);

	&.is-open {
		transform: translate3d(0, 0, 0);
	}

	&.is-dragging {
		transition: none;
	}
}

.sheet-handle-zone {
	width: 100%;
	padding: 18rpx 0 14rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.sheet-handle {
	width: 76rpx;
	height: 8rpx;
	border-radius: 999rpx;
	background: rgba(132, 148, 170, 0.38);
}

.sheet-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-bottom: 18rpx;
	border-bottom: 1px solid rgba(154, 172, 194, 0.16);
}

.sheet-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #202A36;
}

.close-btn {
	width: 58rpx;
	height: 58rpx;
	flex-shrink: 0;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(235, 242, 251, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 168, 190, 0.24);
	border-bottom: 1px solid rgba(146, 164, 186, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
		2rpx 5rpx 12rpx rgba(108, 128, 154, 0.11);
	display: flex;
	align-items: center;
	justify-content: center;
}

.sheet-body {
	padding-top: 22rpx;
}

.section {
	margin-bottom: 22rpx;

	&:last-child {
		margin-bottom: 0;
	}
}

.section-title {
	display: block;
	font-size: 25rpx;
	font-weight: 600;
	color: #24303E;
}

.section-hint {
	display: block;
	margin-top: 4rpx;
	font-size: 21rpx;
	color: #77869A;
	line-height: 1.4;
}

.section-meta {
	flex: 1;
	min-width: 0;
}

.preset-grid-2 {
	margin-top: 14rpx;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 16rpx;
}

.preset-card {
	padding: 12rpx 12rpx 14rpx;
	border-radius: 26rpx;
	background: linear-gradient(
		140deg,
		rgba(255, 255, 255, 0.72) 0%,
		rgba(238, 245, 253, 0.48) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.82),
		2rpx 5rpx 14rpx rgba(108, 128, 154, 0.08);
	display: flex;
	flex-direction: column;
	gap: 12rpx;
	transition: transform 0.16s ease, box-shadow 0.16s ease;

	&:active {
		transform: scale(0.975);
	}

	&.is-selected {
		box-shadow:
			0 0 0 1.5px #4A607A,
			3rpx 8rpx 18rpx rgba(74, 96, 122, 0.16);
	}
}

.preset-swatch {
	width: 100%;
	height: 108rpx;
	border-radius: 20rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.70);
	display: flex;
	align-items: center;
	justify-content: center;
}

.preset-check {
	width: 44rpx;
	height: 44rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.84);
	box-shadow: 0 3rpx 10rpx rgba(64, 82, 108, 0.16);
	display: flex;
	align-items: center;
	justify-content: center;
}

.preset-name {
	display: block;
	padding: 0 6rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #202A36;
}

.wallpaper-box {
	padding: 22rpx 24rpx;
	border-radius: 26rpx;
	background: linear-gradient(
		140deg,
		rgba(255, 255, 255, 0.72) 0%,
		rgba(238, 245, 253, 0.50) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.82),
		2rpx 5rpx 14rpx rgba(108, 128, 154, 0.08);
	display: flex;
	flex-direction: column;
	gap: 18rpx;
}

.wallpaper-top-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.wallpaper-actions {
	display: flex;
	align-items: center;
	gap: 10rpx;
	flex-shrink: 0;
}

.action-pill {
	height: 62rpx;
	padding: 0 22rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.88) 0%,
		rgba(235, 243, 253, 0.64) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 170, 192, 0.26);
	border-bottom: 1px solid rgba(144, 162, 186, 0.30);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.84),
		2rpx 5rpx 12rpx rgba(108, 128, 154, 0.11);
	display: flex;
	align-items: center;
	gap: 8rpx;

	&:active {
		transform: scale(0.95);
	}
}

.action-pill-text {
	font-size: 23rpx;
	font-weight: 500;
	color: #263547;
	white-space: nowrap;
}

.ghost-pill {
	height: 62rpx;
	padding: 0 18rpx;
	border-radius: 999rpx;
	background: rgba(232, 240, 250, 0.66);
	border: 1px solid rgba(152, 170, 192, 0.26);
	display: flex;
	align-items: center;
	justify-content: center;
}

.ghost-pill-text {
	font-size: 22rpx;
	color: #54667B;
	white-space: nowrap;
}

/* 磁吸拖动「模糊 / 透明」分段轨道 */
.wallpaper-mode-row {
	padding-top: 16rpx;
	border-top: 1px solid rgba(154, 172, 194, 0.16);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.mode-label {
	font-size: 23rpx;
	font-weight: 500;
	color: #46576B;
}

.mode-segment {
	position: relative;
	width: 232rpx;
	height: 62rpx;
	padding: 6rpx;
	border-radius: 999rpx;
	background: rgba(224, 234, 246, 0.68);
	border-top: 1px solid rgba(152, 170, 192, 0.22);
	border-left: 1px solid rgba(152, 170, 192, 0.18);
	border-right: 1px solid rgba(255, 255, 255, 0.86);
	border-bottom: 1px solid rgba(255, 255, 255, 0.92);
	box-shadow: inset 1rpx 2rpx 6rpx rgba(114, 134, 160, 0.10);
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	align-items: center;
	touch-action: none;
}

/* 实体滑块外层：负责跟手移动与弹簧磁吸 */
.mode-slider-wrap {
	position: absolute;
	top: 6rpx;
	bottom: 6rpx;
	left: 6rpx;
	width: calc(50% - 6rpx);
	z-index: 1;
	pointer-events: none;
	will-change: transform;
	transition: transform 0.34s cubic-bezier(0.28, 1.24, 0.42, 1);

	&.is-dragging {
		transition: none;
	}
}

/* 实体滑块胶囊：拖动/吸附时产生液态果冻微拉伸与抬升投影 */
.mode-slider-pill {
	width: 100%;
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(138deg, #566D87 0%, #3A4C63 100%);
	border-top: 1px solid rgba(255, 255, 255, 0.40);
	border-left: 1px solid rgba(255, 255, 255, 0.30);
	border-right: 1px solid rgba(34, 46, 62, 0.28);
	border-bottom: 1px solid rgba(28, 40, 54, 0.36);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.32),
		2rpx 5rpx 12rpx rgba(60, 80, 108, 0.24);
	transition: transform 0.22s cubic-bezier(0.25, 1.25, 0.45, 1), box-shadow 0.2s ease;

	&.is-dragging-pill {
		transform: scaleX(1.07) scaleY(0.94);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.46),
			3rpx 8rpx 18rpx rgba(60, 80, 108, 0.32);
	}

	&.is-snapping-pill {
		transform: scaleX(1.06) scaleY(0.95);
	}
}

.mode-option {
	position: relative;
	z-index: 2;
	height: 100%;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;

	&.is-active .mode-option-text {
		color: #F7FAFE;
		font-weight: 600;
	}
}

.mode-option-text {
	font-size: 22rpx;
	font-weight: 500;
	color: #4E6075;
	transition: color 0.18s ease;
}
</style>
