<template>
	<view v-if="visible" class="sheet-mask" @tap="onClose" @touchmove.stop.prevent>
		<view class="sheet-panel" :style="{ paddingTop: topInset + 10 + 'px' }" @tap.stop>
			<view class="sheet-header">
				<view>
					<text class="sheet-title">选择周次</text>
					<text class="sheet-desc">当前第 {{ actualCurrentWeek }} 周</text>
				</view>
				<view class="sheet-actions">
					<view
						v-if="selectedWeek !== actualCurrentWeek"
						class="today-chip"
						@tap="onSelectWeek(actualCurrentWeek)"
					>
						<text class="today-chip-text">回本周</text>
					</view>
					<view class="close-chip" @tap="onClose">
						<text class="close-chip-text">完成</text>
					</view>
				</view>
			</view>

			<!-- 1 ~ 20 周毛玻璃键帽网格 -->
			<view class="week-grid">
				<view
					v-for="w in weekList"
					:key="w"
					class="week-cell"
					:class="{
						'is-selected': w === selectedWeek,
						'is-actual': w === actualCurrentWeek && w !== selectedWeek
					}"
					@tap="onSelectWeek(w)"
				>
					<text class="week-num">第{{ w }}周</text>
					<text v-if="w === actualCurrentWeek" class="actual-tag">本周</text>
				</view>
			</view>

			<!-- 开学第一周周一日期设置 -->
			<view class="semester-bar">
				<view class="semester-info">
					<text class="semester-label">开学第一周周一</text>
				</view>
				<picker mode="date" :value="semesterStartDate" @change="onDateChange">
					<view class="date-picker-pill">
						<text class="date-picker-text">{{ semesterStartDate }}</text>
						<text class="date-picker-arrow">修改</text>
						<GlassIcon name="chevron-down" :size="22" color="#5A6C80" />
					</view>
				</picker>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue';
import GlassIcon from '@/components/GlassIcon.vue';

const props = defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	selectedWeek: {
		type: Number,
		default: 1
	},
	actualCurrentWeek: {
		type: Number,
		default: 1
	},
	maxWeeks: {
		type: Number,
		default: 20
	},
	semesterStartDate: {
		type: String,
		default: '2026-09-07'
	},
	topInset: {
		type: Number,
		default: 0
	}
});

const emit = defineEmits(['close', 'select-week', 'change-start-date']);

const weekList = computed(() =>
	Array.from({ length: props.maxWeeks }, (_, idx) => idx + 1)
);

function onSelectWeek(week) {
	emit('select-week', week);
}

function onDateChange(e) {
	const value = e && e.detail && e.detail.value;
	if (value) {
		emit('change-start-date', value);
	}
}

function onClose() {
	emit('close');
}
</script>

<style lang="scss" scoped>
.sheet-mask {
	position: fixed;
	inset: 0;
	z-index: 998;
	background: rgba(30, 42, 58, 0.22);
	-webkit-backdrop-filter: blur(10px) saturate(125%);
	backdrop-filter: blur(10px) saturate(125%);
	display: flex;
	flex-direction: column;
}

.sheet-panel {
	width: 100%;
	background: linear-gradient(
		146deg,
		rgba(255, 255, 255, 0.82) 0%,
		rgba(241, 247, 254, 0.68) 100%
	);
	-webkit-backdrop-filter: blur(28px) saturate(145%);
	backdrop-filter: blur(28px) saturate(145%);
	border-bottom-left-radius: 38rpx;
	border-bottom-right-radius: 38rpx;
	border-bottom: 1px solid rgba(255, 255, 255, 0.84);
	box-shadow:
		inset 0 -1px 0 rgba(146, 166, 190, 0.22),
		0 20rpx 48rpx rgba(84, 106, 134, 0.16),
		0 4rpx 14rpx rgba(84, 106, 134, 0.08);
	padding: 20rpx 30rpx 32rpx;
}

.sheet-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 16rpx 0 22rpx;
}

.sheet-title {
	display: block;
	font-size: 32rpx;
	font-weight: 600;
	color: #202A36;
}

.sheet-desc {
	display: block;
	margin-top: 4rpx;
	font-size: 22rpx;
	color: #79879A;
}

.sheet-actions {
	display: flex;
	align-items: center;
	gap: 14rpx;
}

.today-chip {
	height: 50rpx;
	padding: 0 22rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(
		135deg,
		rgba(210, 228, 246, 0.78) 0%,
		rgba(192, 214, 238, 0.62) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.88);
	border-left: 1px solid rgba(255, 255, 255, 0.82);
	border-right: 1px solid rgba(138, 166, 196, 0.28);
	border-bottom: 1px solid rgba(138, 166, 196, 0.32);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.76),
		2rpx 4rpx 10rpx rgba(108, 134, 164, 0.12);
}

.today-chip-text {
	display: block;
	font-size: 24rpx;
	line-height: 1;
	color: #2A4560;
	font-weight: 600;
}

.close-chip {
	height: 50rpx;
	padding: 0 22rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.78) 0%,
		rgba(238, 245, 253, 0.54) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.90);
	border-left: 1px solid rgba(255, 255, 255, 0.84);
	border-right: 1px solid rgba(152, 168, 190, 0.26);
	border-bottom: 1px solid rgba(146, 164, 186, 0.30);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.82),
		2rpx 4rpx 10rpx rgba(108, 128, 154, 0.09);
}

.close-chip-text {
	display: block;
	font-size: 24rpx;
	line-height: 1;
	color: #4A5A6D;
	font-weight: 500;
}

.week-grid {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: 14rpx;
}

/* 轻拟物毛玻璃周次键帽 */
.week-cell {
	height: 84rpx;
	border-radius: 22rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.72) 0%,
		rgba(236, 243, 252, 0.46) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.90);
	border-left: 1px solid rgba(255, 255, 255, 0.84);
	border-right: 1px solid rgba(154, 172, 194, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.82),
		inset -1px -1px 0 rgba(148, 166, 190, 0.14),
		2rpx 5rpx 12rpx rgba(112, 132, 158, 0.10);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 2rpx;
	transition: transform 0.12s ease;

	&:active {
		transform: scale(0.95);
	}

	&.is-actual {
		background: linear-gradient(
			138deg,
			rgba(226, 240, 253, 0.78) 0%,
			rgba(202, 224, 246, 0.56) 100%
		);
		border-right-color: rgba(132, 166, 200, 0.34);
		border-bottom-color: rgba(132, 166, 200, 0.38);

		.week-num {
			color: #274460;
			font-weight: 600;
		}

		.actual-tag {
			color: #4D6F90;
		}
	}

	&.is-selected {
		background: linear-gradient(138deg, #526780 0%, #3A4C63 100%);
		border-top-color: rgba(255, 255, 255, 0.38);
		border-left-color: rgba(255, 255, 255, 0.30);
		border-right-color: rgba(34, 46, 62, 0.30);
		border-bottom-color: rgba(28, 40, 54, 0.38);
		box-shadow:
			inset 1px 1px 0 rgba(255, 255, 255, 0.30),
			2rpx 6rpx 14rpx rgba(60, 80, 108, 0.24);

		.week-num,
		.actual-tag {
			color: #F7FAFE;
		}
	}
}

.week-num {
	font-size: 24rpx;
	font-weight: 500;
	color: #2A3544;
}

.actual-tag {
	font-size: 18rpx;
	color: #748498;
}

/* 轻微内嵌式磨砂槽 */
.semester-bar {
	margin-top: 26rpx;
	padding: 20rpx 22rpx;
	border-radius: 24rpx;
	background: linear-gradient(
		140deg,
		rgba(228, 236, 247, 0.50) 0%,
		rgba(244, 248, 254, 0.58) 100%
	);
	border-top: 1px solid rgba(154, 172, 194, 0.22);
	border-left: 1px solid rgba(154, 172, 194, 0.20);
	border-right: 1px solid rgba(255, 255, 255, 0.80);
	border-bottom: 1px solid rgba(255, 255, 255, 0.86);
	box-shadow: inset 1rpx 2rpx 6rpx rgba(118, 138, 164, 0.08);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.semester-info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.semester-label {
	font-size: 25rpx;
	font-weight: 600;
	color: #202A36;
}

.date-picker-pill {
	flex-shrink: 0;
	padding: 12rpx 20rpx 12rpx 22rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.88) 0%,
		rgba(240, 246, 253, 0.68) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.96);
	border-left: 1px solid rgba(255, 255, 255, 0.90);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
		2rpx 5rpx 14rpx rgba(108, 128, 154, 0.11);
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.date-picker-text {
	font-size: 24rpx;
	font-weight: 600;
	color: #202A36;
}

.date-picker-arrow {
	font-size: 22rpx;
	color: #5E6E82;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	.sheet-panel {
		background: rgba(247, 250, 254, 0.96);
	}
}
</style>
