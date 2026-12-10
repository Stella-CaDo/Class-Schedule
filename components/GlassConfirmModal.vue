<template>
	<view
		v-if="rendered"
		class="confirm-mask"
		:class="{ 'is-open': isOpen, 'is-closing': isClosing }"
		@tap="handleCancel"
		@touchmove.stop.prevent
	>
		<view
			class="confirm-card"
			:class="{ 'is-open': isOpen, 'is-closing': isClosing }"
			@tap.stop
		>
			<!-- 顶层左上柔光高光层 -->
			<view class="confirm-specular" aria-hidden="true"></view>

			<view class="confirm-body">
				<view class="confirm-icon-badge" :class="{ 'is-danger': danger }">
					<GlassIcon
						:name="icon"
						:size="34"
						:color="danger ? '#9A4856' : '#3A526C'"
					/>
				</view>

				<text class="confirm-title">{{ title }}</text>

				<view v-if="highlightText" class="confirm-course-pill">
					<text class="confirm-course-text">{{ highlightText }}</text>
				</view>

				<text v-if="message" class="confirm-message">{{ message }}</text>
			</view>

			<view class="confirm-actions">
				<view class="confirm-btn is-cancel" @tap="handleCancel">
					<text class="confirm-btn-text is-cancel-text">{{ cancelText }}</text>
				</view>
				<view
					class="confirm-btn"
					:class="danger ? 'is-danger' : 'is-primary'"
					@tap="handleConfirm"
				>
					<text
						class="confirm-btn-text"
						:class="danger ? 'is-danger-text' : 'is-primary-text'"
					>
						{{ confirmText }}
					</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import GlassIcon from './GlassIcon.vue';

const props = defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	title: {
		type: String,
		default: '确认操作？'
	},
	highlightText: {
		type: String,
		default: ''
	},
	message: {
		type: String,
		default: ''
	},
	confirmText: {
		type: String,
		default: '确认'
	},
	cancelText: {
		type: String,
		default: '取消'
	},
	icon: {
		type: String,
		default: 'trash'
	},
	danger: {
		type: Boolean,
		default: true
	}
});

const emit = defineEmits(['confirm', 'cancel']);

const rendered = ref(false);
const isOpen = ref(false);
const isClosing = ref(false);
let openTimer = null;
let closeTimer = null;

function clearTimers() {
	if (openTimer) {
		clearTimeout(openTimer);
		openTimer = null;
	}
	if (closeTimer) {
		clearTimeout(closeTimer);
		closeTimer = null;
	}
}

watch(
	() => props.visible,
	(val) => {
		clearTimers();
		if (val) {
			rendered.value = true;
			isClosing.value = false;
			isOpen.value = false;
			openTimer = setTimeout(() => {
				isOpen.value = true;
				openTimer = null;
			}, 20);
		} else if (rendered.value) {
			isClosing.value = true;
			isOpen.value = false;
			closeTimer = setTimeout(() => {
				rendered.value = false;
				isClosing.value = false;
				closeTimer = null;
			}, 220);
		}
	},
	{ immediate: true }
);

onBeforeUnmount(() => {
	clearTimers();
});

function handleCancel() {
	emit('cancel');
}

function handleConfirm() {
	emit('confirm');
}
</script>

<style lang="scss" scoped>
.confirm-mask {
	position: fixed;
	inset: 0;
	z-index: 1200;
	padding: 44rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(28, 39, 54, 0);
	-webkit-backdrop-filter: blur(0px);
	backdrop-filter: blur(0px);
	transition:
		background 0.24s ease,
		backdrop-filter 0.24s ease,
		-webkit-backdrop-filter 0.24s ease;

	&.is-open {
		background: rgba(28, 39, 54, 0.26);
		-webkit-backdrop-filter: blur(10px) saturate(125%);
		backdrop-filter: blur(10px) saturate(125%);
	}

	&.is-closing {
		transition:
			background 0.18s ease,
			backdrop-filter 0.18s ease,
			-webkit-backdrop-filter 0.18s ease;
	}
}

.confirm-card {
	position: relative;
	width: 100%;
	max-width: 580rpx;
	padding: 36rpx 28rpx 28rpx;
	box-sizing: border-box;
	border-radius: 36rpx;
	background: linear-gradient(
		144deg,
		rgba(255, 255, 255, 0.88) 0%,
		rgba(241, 247, 254, 0.76) 100%
	);
	-webkit-backdrop-filter: blur(28px) saturate(148%);
	backdrop-filter: blur(28px) saturate(148%);
	border-top: 1px solid rgba(255, 255, 255, 0.96);
	border-left: 1px solid rgba(255, 255, 255, 0.90);
	border-right: 1px solid rgba(150, 168, 192, 0.28);
	border-bottom: 1px solid rgba(140, 158, 184, 0.34);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.92),
		inset -1px -1px 0 rgba(145, 164, 188, 0.18),
		8rpx 22rpx 54rpx rgba(72, 92, 122, 0.20),
		2rpx 6rpx 16rpx rgba(72, 92, 122, 0.08);
	overflow: hidden;
	isolation: isolate;
	opacity: 0;
	transform: translate3d(0, 18rpx, 0) scale(0.88);
	will-change: transform, opacity;
	transition:
		transform 0.34s cubic-bezier(0.28, 1.24, 0.42, 1),
		opacity 0.22s ease;

	&.is-open {
		opacity: 1;
		transform: translate3d(0, 0, 0) scale(1);
	}

	&.is-closing {
		opacity: 0;
		transform: translate3d(0, 10rpx, 0) scale(0.93);
		transition:
			transform 0.18s cubic-bezier(0.4, 0, 0.2, 1),
			opacity 0.16s ease;
	}
}

.confirm-specular {
	position: absolute;
	inset: 0;
	z-index: 0;
	pointer-events: none;
	background: linear-gradient(
		135deg,
		rgba(255, 255, 255, 0.48) 0%,
		rgba(255, 255, 255, 0.10) 30%,
		transparent 58%
	);
}

.confirm-body {
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.confirm-icon-badge {
	width: 78rpx;
	height: 78rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(
		140deg,
		rgba(232, 240, 250, 0.90) 0%,
		rgba(216, 228, 244, 0.72) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(150, 168, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.84),
		2rpx 6rpx 16rpx rgba(114, 134, 162, 0.12);

	&.is-danger {
		background: linear-gradient(
			140deg,
			rgba(252, 236, 239, 0.94) 0%,
			rgba(244, 216, 222, 0.76) 100%
		);
		border-right-color: rgba(188, 128, 140, 0.24);
		border-bottom-color: rgba(178, 118, 130, 0.28);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
			2rpx 6rpx 16rpx rgba(168, 102, 116, 0.14);
	}
}

.confirm-title {
	margin-top: 20rpx;
	font-size: 32rpx;
	font-weight: 600;
	color: #202A36;
	line-height: 1.3;
}

.confirm-course-pill {
	margin-top: 14rpx;
	max-width: 100%;
	padding: 8rpx 20rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.72);
	border: 1px solid rgba(154, 172, 194, 0.24);
	border-top-color: rgba(255, 255, 255, 0.94);
	display: flex;
	align-items: center;
	justify-content: center;
}

.confirm-course-text {
	font-size: 24rpx;
	font-weight: 600;
	color: #2F4359;
	line-height: 1.25;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.confirm-message {
	margin-top: 14rpx;
	padding: 0 12rpx;
	font-size: 24rpx;
	color: #5C6D81;
	line-height: 1.55;
}

.confirm-actions {
	position: relative;
	z-index: 2;
	margin-top: 32rpx;
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.confirm-btn {
	flex: 1;
	height: 82rpx;
	padding: 0 16rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.16s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.16s ease;

	&:active {
		transform: scale(0.95);
	}

	&.is-cancel {
		background: linear-gradient(
			138deg,
			rgba(255, 255, 255, 0.86) 0%,
			rgba(236, 244, 253, 0.62) 100%
		);
		border-top: 1px solid rgba(255, 255, 255, 0.96);
		border-left: 1px solid rgba(255, 255, 255, 0.90);
		border-right: 1px solid rgba(152, 170, 192, 0.26);
		border-bottom: 1px solid rgba(144, 162, 186, 0.30);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
			2rpx 6rpx 16rpx rgba(108, 128, 156, 0.11);
	}

	&.is-primary {
		background: linear-gradient(138deg, #556B85 0%, #3A4C63 100%);
		border-top: 1px solid rgba(255, 255, 255, 0.36);
		border-left: 1px solid rgba(255, 255, 255, 0.28);
		border-right: 1px solid rgba(34, 46, 62, 0.28);
		border-bottom: 1px solid rgba(28, 40, 54, 0.36);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.30),
			3rpx 8rpx 20rpx rgba(60, 80, 108, 0.22);
	}

	&.is-danger {
		background: linear-gradient(138deg, #B56270 0%, #964856 100%);
		border-top: 1px solid rgba(255, 232, 236, 0.42);
		border-left: 1px solid rgba(255, 232, 236, 0.32);
		border-right: 1px solid rgba(112, 46, 58, 0.28);
		border-bottom: 1px solid rgba(98, 38, 48, 0.36);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 236, 240, 0.32),
			3rpx 8rpx 22rpx rgba(154, 72, 86, 0.24);
	}
}

.confirm-btn-text {
	display: block;
	font-size: 25rpx;
	font-weight: 600;
	line-height: 1;
	white-space: nowrap;

	&.is-cancel-text {
		color: #354A62;
	}

	&.is-primary-text,
	&.is-danger-text {
		color: #FDFEFF;
	}
}
</style>
