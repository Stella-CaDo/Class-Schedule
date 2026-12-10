<template>
	<view
		v-if="rendered"
		class="modal-mask"
		:class="{ 'is-open': isOpen, 'is-closing': isClosing }"
		@tap="onClose"
		@touchmove.stop.prevent
	>
		<view
			class="modal-card"
			:class="{ 'is-open': isOpen, 'is-closing': isClosing }"
			:style="modalCardStyle"
			@tap.stop
		>
			<!-- 弹窗顶层左上柔光高光层 -->
			<view class="modal-specular" aria-hidden="true"></view>
			<!-- 展开瞬间 135deg 柔和珠光扫过 -->
			<view
				class="modal-sweep-glint"
				:class="{ 'is-sweeping': isOpen }"
				aria-hidden="true"
			></view>

			<!-- 顶栏标题 -->
			<view class="modal-header">
				<view class="modal-header-left">
					<text class="modal-subtitle">
						{{ dayLabel }} · {{ timeRangeText }}
					</text>
					<text v-if="courses.length > 1" class="conflict-tip">
						共 {{ courses.length }} 门课程
					</text>
				</view>
				<view class="close-btn" @tap="onClose">
					<GlassIcon name="close" :size="26" color="#48586B" />
				</view>
			</view>

			<!-- 课程详情列表（内层包裹容器保证左右对称留白） -->
			<scroll-view scroll-y class="course-list" :show-scrollbar="false">
				<view class="course-list-inner" :class="{ 'is-revealed': isOpen }">
					<view
						v-for="(course, idx) in courses"
						:key="course.id + '_' + idx"
						class="course-detail-item"
						:class="{ 'is-inactive': !course.isCurrentWeek }"
						:style="getDetailBaseStyle(course)"
					>
						<!-- Layer 2: 流光折射层 -->
						<view
							v-if="course.isCurrentWeek"
							class="detail-layer-iridescence"
							:style="{ backgroundImage: getDetailPalette(course).iridescence }"
						></view>
						<!-- Layer 3: 左上光源高光倒角层 -->
						<view
							class="detail-layer-specular"
							:style="{
								backgroundImage: getDetailPalette(course).specularSheen,
								boxShadow: getDetailPalette(course).innerBevel
							}"
						></view>
						<!-- Layer 4: 内容承载层 -->
						<view class="detail-layer-content">
							<view class="course-title-row">
								<view
									class="color-dot"
									:style="{ backgroundColor: getDetailPalette(course).accentDot }"
								></view>
								<text
									class="course-title"
									:style="{ color: getDetailPalette(course).titleColor }"
								>
									{{ course.name }}
								</text>
								<text
									class="week-status-tag"
									:class="course.isCurrentWeek ? 'tag-active' : 'tag-inactive'"
								>
									{{ course.isCurrentWeek ? '本周' : '非本周' }}
								</text>
							</view>

							<view class="info-rows">
								<view class="info-row">
									<text class="info-label">教室</text>
									<text class="info-value">{{ course.classroom ? '@' + course.classroom : '未标注教室' }}</text>
								</view>
								<view class="info-row">
									<text class="info-label">教师</text>
									<text class="info-value">{{ course.teacher || '待定' }}</text>
								</view>
								<view class="info-row">
									<text class="info-label">周次</text>
									<text class="info-value">{{ course.weeksText || '全学期' }}</text>
								</view>
								<view class="info-row">
									<text class="info-label">节次</text>
									<text class="info-value">{{ getCourseTimeText(course) }}</text>
								</view>
								<view v-if="course.credits" class="info-row">
									<text class="info-label">学分</text>
									<text class="info-value">{{ course.credits }} 学分</text>
								</view>
							</view>

							<!-- 单课快捷操作：编辑调课 / 删除 -->
							<view class="item-actions">
								<view class="item-action-pill" @tap="onEditCourse(course)">
									<GlassIcon name="edit" :size="24" color="#3A5068" />
									<text class="item-action-text">编辑 / 调色</text>
								</view>
								<view class="item-action-pill is-danger" @tap="onDeleteCourse(course)">
									<GlassIcon name="trash" :size="24" color="#8A4B56" />
									<text class="item-action-text is-danger-text">删除</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</scroll-view>

			<view class="modal-footer">
				<view class="confirm-btn" @tap="onClose">
					<text class="confirm-btn-text">知道了</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import { TIME_SLOTS } from '@/config/school.js';
import {
	INACTIVE_GLASS_PALETTE,
	buildGlassCardBaseStyle
} from '@/config/palette.js';
import { formatNodeTimeRange, getWeekdayLabel } from '@/utils/date.js';
import GlassIcon from '@/components/GlassIcon.vue';

const props = defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	card: {
		type: Object,
		default: null
	},
	origin: {
		type: Object,
		default: () => ({ dx: 0, dy: 24, sx: 0.36, sy: 0.36 })
	}
});

const emit = defineEmits(['close', 'edit-course', 'delete-course']);

// 保留最近一次 card 快照，确保离场缩回原位动画期间内容不闪烁消失
const cachedCard = ref(null);
const rendered = ref(false);
const isOpen = ref(false);
const isClosing = ref(false);
let animTimer = null;

watch(
	() => props.card,
	(val) => {
		if (val) cachedCard.value = val;
	},
	{ immediate: true }
);

watch(
	() => props.visible,
	(val) => {
		if (animTimer) {
			clearTimeout(animTimer);
			animTimer = null;
		}
		if (val) {
			if (props.card) cachedCard.value = props.card;
			isClosing.value = false;
			rendered.value = true;
			isOpen.value = false;
			animTimer = setTimeout(() => {
				isOpen.value = true;
				animTimer = null;
			}, 24);
		} else if (rendered.value) {
			isOpen.value = false;
			isClosing.value = true;
			animTimer = setTimeout(() => {
				rendered.value = false;
				isClosing.value = false;
				animTimer = null;
			}, 235);
		}
	},
	{ immediate: true }
);

onBeforeUnmount(() => {
	if (animTimer) {
		clearTimeout(animTimer);
		animTimer = null;
	}
});

const displayCard = computed(() => props.card || cachedCard.value);

const courses = computed(() =>
	displayCard.value && Array.isArray(displayCard.value.courses)
		? displayCard.value.courses
		: []
);

const dayLabel = computed(() => {
	if (!displayCard.value) return '';
	return getWeekdayLabel(displayCard.value.day);
});

const timeRangeText = computed(() => {
	if (!displayCard.value) return '';
	return formatNodeTimeRange(
		displayCard.value.startNode,
		displayCard.value.step,
		TIME_SLOTS
	);
});

// 方案 1：原位浮起展开（从被点击卡片坐标与比例平滑飞入中心，关闭时缩回原位）
const modalCardStyle = computed(() => {
	if (isOpen.value) {
		return {
			transform: 'translate3d(0, 0, 0) scale(1, 1)',
			opacity: 1
		};
	}
	const o = props.origin || { dx: 0, dy: 24, sx: 0.36, sy: 0.36 };
	const dx = Number(o.dx) || 0;
	const dy = Number(o.dy) || 0;
	const sx = Math.max(0.24, Math.min(0.65, Number(o.sx) || 0.36));
	const sy = Math.max(0.24, Math.min(0.65, Number(o.sy) || 0.36));
	return {
		transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
		opacity: 0.08
	};
});

function getDetailPalette(course) {
	return course.isCurrentWeek && course.palette
		? course.palette
		: INACTIVE_GLASS_PALETTE;
}

function getDetailBaseStyle(course) {
	return buildGlassCardBaseStyle(getDetailPalette(course));
}

function getCourseTimeText(course) {
	return `${getWeekdayLabel(course.day)} · ${formatNodeTimeRange(course.startNode, course.step, TIME_SLOTS)}`;
}

function onClose() {
	emit('close');
}

function onEditCourse(course) {
	emit('edit-course', course);
}

function onDeleteCourse(course) {
	emit('delete-course', course);
}
</script>

<style lang="scss" scoped>
.modal-mask {
	position: fixed;
	inset: 0;
	z-index: 999;
	background: rgba(30, 42, 58, 0);
	-webkit-backdrop-filter: blur(0px);
	backdrop-filter: blur(0px);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40rpx;
	transition:
		background 0.28s ease,
		backdrop-filter 0.28s ease,
		-webkit-backdrop-filter 0.28s ease;

	&.is-open {
		background: rgba(30, 42, 58, 0.24);
		-webkit-backdrop-filter: blur(12px) saturate(125%);
		backdrop-filter: blur(12px) saturate(125%);
	}

	&.is-closing {
		transition:
			background 0.20s ease,
			backdrop-filter 0.20s ease,
			-webkit-backdrop-filter 0.20s ease;
	}
}

.modal-card {
	position: relative;
	width: 100%;
	max-width: 640rpx;
	max-height: 78vh;
	background: linear-gradient(
		142deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(241, 247, 254, 0.70) 100%
	);
	-webkit-backdrop-filter: blur(28px) saturate(145%);
	backdrop-filter: blur(28px) saturate(145%);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(150, 168, 192, 0.28);
	border-bottom: 1px solid rgba(140, 158, 184, 0.34);
	border-radius: 36rpx;
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.90),
		inset -1px -1px 0 rgba(145, 164, 188, 0.20),
		8rpx 22rpx 52rpx rgba(76, 98, 128, 0.18),
		2rpx 6rpx 16rpx rgba(76, 98, 128, 0.08);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	isolation: isolate;
	will-change: transform, opacity;
	transition:
		transform 0.34s cubic-bezier(0.22, 1.12, 0.36, 1),
		opacity 0.22s ease;

	&.is-closing {
		transition:
			transform 0.22s cubic-bezier(0.4, 0, 0.2, 1),
			opacity 0.18s ease;
	}
}

.modal-specular {
	position: absolute;
	inset: 0;
	z-index: 0;
	pointer-events: none;
	background: linear-gradient(
		135deg,
		rgba(255, 255, 255, 0.44) 0%,
		rgba(255, 255, 255, 0.10) 28%,
		transparent 56%
	);
}

/* 展开瞬间沿左上光源方向掠过的一道柔和珠光 */
.modal-sweep-glint {
	position: absolute;
	top: -40%;
	left: -120%;
	width: 72%;
	height: 180%;
	z-index: 1;
	pointer-events: none;
	background: linear-gradient(
		115deg,
		transparent 0%,
		rgba(255, 255, 255, 0.46) 48%,
		transparent 100%
	);
	transform: skewX(-18deg) translate3d(0, 0, 0);
	opacity: 0;

	&.is-sweeping {
		animation: detailSpecularSweep 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.06s 1 forwards;
	}
}

@keyframes detailSpecularSweep {
	0% {
		opacity: 0;
		transform: skewX(-18deg) translate3d(0, 0, 0);
	}
	25% {
		opacity: 0.9;
	}
	100% {
		opacity: 0;
		transform: skewX(-18deg) translate3d(380%, 0, 0);
	}
}

@media (prefers-reduced-motion: reduce) {
	.modal-card,
	.modal-mask,
	.course-list-inner {
		transition: none;
	}
	.modal-sweep-glint.is-sweeping {
		animation: none;
	}
}

.modal-header {
	position: relative;
	z-index: 2;
	padding: 26rpx 30rpx 18rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	border-bottom: 1px solid rgba(154, 172, 194, 0.18);
}

.modal-header-left {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.modal-subtitle {
	font-size: 26rpx;
	font-weight: 600;
	color: #202A36;
}

.conflict-tip {
	font-size: 21rpx;
	color: #5D7088;
}

.close-btn {
	width: 58rpx;
	height: 58rpx;
	flex-shrink: 0;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.82) 0%,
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
	transition: transform 0.16s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		transform: scale(0.92);
	}
}

.course-list {
	position: relative;
	z-index: 2;
	width: 100%;
	max-height: 56vh;
}

.course-list-inner {
	padding: 22rpx 28rpx;
	opacity: 0;
	transform: translate3d(0, 12rpx, 0);
	transition: opacity 0.24s ease 0.06s, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1) 0.06s;

	&.is-revealed {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}
}

/* 四层标准化流光磨砂玻璃详情卡 */
.course-detail-item {
	position: relative;
	border-radius: 26rpx;
	border-width: 1px;
	border-style: solid;
	-webkit-backdrop-filter: blur(14px) saturate(135%);
	backdrop-filter: blur(14px) saturate(135%);
	overflow: hidden;
	isolation: isolate;
	margin-bottom: 20rpx;

	&:last-child {
		margin-bottom: 0;
	}

	&.is-inactive {
		opacity: 0.78;
		border-style: dashed;
		border-width: 1.2px;
		filter: saturate(0.18);
	}
}

.detail-layer-iridescence {
	position: absolute;
	inset: 0;
	z-index: 1;
	pointer-events: none;
	border-radius: inherit;
}

.detail-layer-specular {
	position: absolute;
	inset: 0;
	z-index: 2;
	pointer-events: none;
	border-radius: inherit;
}

.detail-layer-content {
	position: relative;
	z-index: 3;
	padding: 24rpx 26rpx;
}

.course-title-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 18rpx;
}

.color-dot {
	width: 16rpx;
	height: 16rpx;
	border-radius: 999rpx;
	flex-shrink: 0;
	box-shadow:
		inset 1px 1px 2px rgba(255, 255, 255, 0.72),
		1rpx 2rpx 6rpx rgba(96, 118, 146, 0.22);
}

.course-title {
	flex: 1;
	font-size: 31rpx;
	font-weight: 600;
	color: #202A36;
	line-height: 1.35;
}

.week-status-tag {
	flex-shrink: 0;
	height: 38rpx;
	padding: 0 14rpx;
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	font-size: 20rpx;
	line-height: 1;
	border-radius: 999rpx;
}

.tag-active {
	background: rgba(255, 255, 255, 0.68);
	border-top: 1px solid rgba(255, 255, 255, 0.90);
	border-left: 1px solid rgba(255, 255, 255, 0.84);
	border-right: 1px solid rgba(145, 166, 190, 0.24);
	border-bottom: 1px solid rgba(145, 166, 190, 0.28);
	color: #2D435B;
	font-weight: 500;
}

.tag-inactive {
	background: rgba(255, 255, 255, 0.50);
	border: 1px solid rgba(154, 168, 186, 0.30);
	color: #6B7888;
}

.info-rows {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.info-row {
	display: flex;
	align-items: flex-start;
	gap: 20rpx;
}

.info-label {
	width: 72rpx;
	flex-shrink: 0;
	font-size: 24rpx;
	color: #6B798B;
}

.info-value {
	flex: 1;
	font-size: 25rpx;
	color: #2A3544;
	line-height: 1.45;
}

.item-actions {
	margin-top: 20rpx;
	padding-top: 16rpx;
	border-top: 1px solid rgba(154, 172, 194, 0.18);
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: 12rpx;
}

.item-action-pill {
	height: 56rpx;
	padding: 0 20rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.68);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.82);
	display: flex;
	align-items: center;
	gap: 8rpx;
	transition: transform 0.14s ease;

	&:active {
		transform: scale(0.95);
	}

	&.is-danger {
		background: rgba(252, 236, 240, 0.70);
		border-right-color: rgba(196, 142, 152, 0.28);
		border-bottom-color: rgba(196, 142, 152, 0.32);
	}
}

.item-action-text {
	font-size: 22rpx;
	font-weight: 500;
	color: #364B63;

	&.is-danger-text {
		color: #8A4B56;
	}
}

.modal-footer {
	position: relative;
	z-index: 2;
	padding: 16rpx 28rpx 26rpx;
}

.confirm-btn {
	height: 84rpx;
	border-radius: 999rpx;
	background: linear-gradient(138deg, #556B85 0%, #3A4C63 100%);
	border-top: 1px solid rgba(255, 255, 255, 0.40);
	border-left: 1px solid rgba(255, 255, 255, 0.32);
	border-right: 1px solid rgba(34, 46, 62, 0.28);
	border-bottom: 1px solid rgba(28, 40, 54, 0.36);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.32),
		3rpx 9rpx 22rpx rgba(60, 80, 108, 0.24);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.18s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.16s ease;

	&:active {
		transform: scale(0.975);
		opacity: 0.92;
	}
}

.confirm-btn-text {
	font-size: 27rpx;
	font-weight: 500;
	color: #F7FAFE;
	letter-spacing: 2rpx;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	.modal-card {
		background: rgba(247, 250, 254, 0.96);
	}
}
</style>
