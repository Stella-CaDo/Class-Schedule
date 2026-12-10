<template>
	<view v-if="visible" class="editor-mask" @tap="onClose" @touchmove.stop.prevent>
		<view class="editor-card" @tap.stop>
			<view class="editor-specular" aria-hidden="true"></view>

			<!-- 顶栏（极简无多余副标题） -->
			<view class="editor-header">
				<text class="editor-title">{{ isEditing ? '编辑课程' : '添加课程' }}</text>
				<view class="close-btn" @tap="onClose">
					<GlassIcon name="close" :size="26" color="#48586B" />
				</view>
			</view>

			<!-- 表单主体（内层包裹容器，避免 Android scroll-view 直接设 padding 导致左右不齐） -->
			<scroll-view scroll-y class="editor-body" :show-scrollbar="false">
				<view class="editor-body-inner">
					<!-- 课程名称 -->
					<view class="field-group">
						<text class="field-label">课程名称 *</text>
						<input
							v-model="form.name"
							class="glass-input"
							placeholder="例如：高等数学 / 选修课"
							placeholder-class="glass-placeholder"
							maxlength="40"
						/>
					</view>

					<!-- 教室 + 教师 -->
					<view class="field-row-2">
						<view class="field-group flex-1">
							<text class="field-label">教室</text>
							<input
								v-model="form.classroom"
								class="glass-input"
								placeholder="如 教A-203"
								placeholder-class="glass-placeholder"
								maxlength="24"
							/>
						</view>
						<view class="field-group flex-1">
							<text class="field-label">教师</text>
							<input
								v-model="form.teacher"
								class="glass-input"
								placeholder="如 林致远"
								placeholder-class="glass-placeholder"
								maxlength="20"
							/>
						</view>
					</view>

					<!-- 星期选择 -->
					<view class="field-group">
						<text class="field-label">星期</text>
						<view class="chip-grid-7">
							<view
								v-for="(lbl, idx) in dayLabels"
								:key="lbl"
								class="glass-chip"
								:class="{ 'is-selected': form.day === idx + 1 }"
								@tap="form.day = idx + 1"
							>
								<text class="glass-chip-text">{{ lbl }}</text>
							</view>
						</view>
					</view>

					<!-- 节次与连堂 -->
					<view class="field-group">
						<view class="field-label-row">
							<text class="field-label">节次</text>
							<text class="field-hint">{{ selectedTimeHint }}</text>
						</view>
						<view class="chip-grid-5">
							<view
								v-for="slot in slots"
								:key="slot.node"
								class="glass-chip"
								:class="{ 'is-selected': form.startNode === slot.node }"
								@tap="onPickStartNode(slot.node)"
							>
								<text class="glass-chip-text">第{{ slot.node }}节</text>
							</view>
						</view>

						<view class="step-row">
							<view
								class="step-chip"
								:class="{ 'is-selected': form.step === 1 }"
								@tap="form.step = 1"
							>
								<text class="step-chip-text">单大节</text>
							</view>
							<view
								class="step-chip"
								:class="{
									'is-selected': form.step === 2,
									'is-disabled': form.startNode >= slots.length
								}"
								@tap="onPickStep(2)"
							>
								<text class="step-chip-text">连上 2 节</text>
							</view>
						</view>
					</view>

					<!-- 上课周次 -->
					<view class="field-group">
						<text class="field-label">上课周次</text>
						<input
							v-model="form.weeksText"
							class="glass-input"
							placeholder="如 1-16周、1-15周(单)、2-16周(双)"
							placeholder-class="glass-placeholder"
							maxlength="40"
						/>
						<view class="preset-weeks-row">
							<view class="mini-pill" @tap="form.weeksText = '1-16周'">
								<text class="mini-pill-text">1-16周</text>
							</view>
							<view class="mini-pill" @tap="form.weeksText = '1-15周(单)'">
								<text class="mini-pill-text">单周</text>
							</view>
							<view class="mini-pill" @tap="form.weeksText = '2-16周(双)'">
								<text class="mini-pill-text">双周</text>
							</view>
							<view class="mini-pill" @tap="form.weeksText = `第${defaultWeek}周`">
								<text class="mini-pill-text">仅第{{ defaultWeek }}周</text>
							</view>
						</view>
					</view>

					<!-- 8 组低饱和流光柔色色板（单行 8 列整齐分布，无换行孤儿） -->
					<view class="field-group">
						<view class="field-label-row">
							<text class="field-label">卡片流光柔色</text>
							<view
								class="auto-pill"
								:class="{ 'is-selected': form.colorIndex === undefined }"
								@tap="form.colorIndex = undefined"
							>
								<text class="auto-pill-text">
									{{ form.colorIndex === undefined ? '✓ 自动配色' : selectedPaletteLabel + ' · 恢复自动' }}
								</text>
							</view>
						</view>
						<view class="swatch-grid-8">
							<view
								v-for="(p, idx) in palettes"
								:key="p.id"
								class="color-swatch"
								:class="{ 'is-selected': form.colorIndex === idx }"
								:style="{
									backgroundImage: p.iridescence + ', ' + p.baseBg,
									borderColor: form.colorIndex === idx ? p.titleColor : p.borderBottomRight
								}"
								@tap="form.colorIndex = idx"
							>
								<GlassIcon
									v-if="form.colorIndex === idx"
									name="check"
									:size="24"
									:color="p.titleColor"
								/>
							</view>
						</view>
					</view>

					<!-- 学分（选填） -->
					<view class="field-group is-last">
						<text class="field-label">学分（选填）</text>
						<input
							v-model="form.credits"
							class="glass-input"
							placeholder="如 3.0"
							placeholder-class="glass-placeholder"
							maxlength="8"
						/>
					</view>
				</view>
			</scroll-view>

			<!-- 底部按钮 -->
			<view class="editor-footer">
				<view class="cancel-btn" @tap="onClose">
					<text class="cancel-btn-text">取消</text>
				</view>
				<view class="save-btn" @tap="onSubmit">
					<text class="save-btn-text">{{ isEditing ? '保存修改' : '确认添加' }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { reactive, computed, watch } from 'vue';
import { TIME_SLOTS } from '@/config/school.js';
import { IRIDESCENT_GLASS_PALETTES } from '@/config/palette.js';
import { formatNodeTimeRange } from '@/utils/date.js';
import { parseWeeksExpression, formatWeeksSummary } from '@/utils/schedule.js';
import GlassIcon from '@/components/GlassIcon.vue';

const props = defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	course: {
		type: Object,
		default: null
	},
	defaultWeek: {
		type: Number,
		default: 1
	},
	maxWeeks: {
		type: Number,
		default: 20
	}
});

const emit = defineEmits(['close', 'save']);

const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];
const slots = TIME_SLOTS;
const palettes = IRIDESCENT_GLASS_PALETTES;

const form = reactive({
	id: '',
	name: '',
	classroom: '',
	teacher: '',
	day: 1,
	startNode: 1,
	step: 1,
	weeksText: '1-16周',
	credits: '',
	colorIndex: undefined
});

const isEditing = computed(() => Boolean(props.course && props.course.id));

const selectedTimeHint = computed(() =>
	formatNodeTimeRange(form.startNode, form.step, slots)
);

const selectedPaletteLabel = computed(() => {
	if (typeof form.colorIndex === 'number' && palettes[form.colorIndex]) {
		return palettes[form.colorIndex].name;
	}
	return '按课程名自动配对';
});

function hydrateForm() {
	if (props.course) {
		form.id = props.course.id || '';
		form.name = props.course.name || '';
		form.classroom = props.course.classroom || '';
		form.teacher = props.course.teacher === '待定' ? '' : props.course.teacher || '';
		form.day = Math.min(7, Math.max(1, Number(props.course.day) || 1));
		form.startNode = Math.min(slots.length, Math.max(1, Number(props.course.startNode) || 1));
		const maxStep = Math.max(1, slots.length - form.startNode + 1);
		form.step = Math.min(maxStep, Math.max(1, Number(props.course.step) || 1));
		form.weeksText = props.course.weeksText || formatWeeksSummary(props.course.weeks);
		form.credits = props.course.credits || '';
		form.colorIndex =
			typeof props.course.colorIndex === 'number' ? props.course.colorIndex : undefined;
	} else {
		const jsDay = new Date().getDay();
		form.id = '';
		form.name = '';
		form.classroom = '';
		form.teacher = '';
		form.day = jsDay === 0 ? 7 : jsDay;
		form.startNode = 1;
		form.step = 1;
		form.weeksText = '1-16周';
		form.credits = '';
		form.colorIndex = undefined;
	}
}

watch(
	() => [props.visible, props.course],
	([vis]) => {
		if (vis) hydrateForm();
	},
	{ immediate: true }
);

function onPickStartNode(node) {
	form.startNode = node;
	if (form.startNode + form.step - 1 > slots.length) {
		form.step = 1;
	}
}

function onPickStep(stepVal) {
	if (form.startNode + stepVal - 1 > slots.length) return;
	form.step = stepVal;
}

function onClose() {
	emit('close');
}

function onSubmit() {
	const trimmedName = String(form.name || '').trim();
	if (!trimmedName) {
		uni.showToast({ title: '请填写课程名称', icon: 'none' });
		return;
	}

	const parsedWeeks = parseWeeksExpression(form.weeksText, props.maxWeeks);
	const finalWeeks =
		parsedWeeks.length > 0
			? parsedWeeks
			: Array.from({ length: props.maxWeeks }, (_, i) => i + 1);
	const finalWeeksText = String(form.weeksText || '').trim() || formatWeeksSummary(finalWeeks);

	emit('save', {
		id: form.id || `manual_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
		name: trimmedName,
		classroom: String(form.classroom || '').trim().replace(/^@+/, ''),
		teacher: String(form.teacher || '').trim() || '待定',
		day: form.day,
		startNode: form.startNode,
		step: form.step,
		weeks: finalWeeks,
		weeksText: finalWeeksText,
		credits: String(form.credits || '').trim(),
		colorIndex: typeof form.colorIndex === 'number' ? form.colorIndex : undefined
	});
}
</script>

<style lang="scss" scoped>
.editor-mask {
	position: fixed;
	inset: 0;
	z-index: 1005;
	background: rgba(30, 42, 58, 0.26);
	-webkit-backdrop-filter: blur(12px) saturate(125%);
	backdrop-filter: blur(12px) saturate(125%);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 32rpx;
}

.editor-card {
	position: relative;
	width: 100%;
	max-width: 660rpx;
	max-height: 86vh;
	background: linear-gradient(
		142deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(241, 247, 254, 0.70) 100%
	);
	-webkit-backdrop-filter: blur(28px) saturate(148%);
	backdrop-filter: blur(28px) saturate(148%);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(150, 168, 192, 0.28);
	border-bottom: 1px solid rgba(140, 158, 184, 0.34);
	border-radius: 36rpx;
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.90),
		inset -1px -1px 0 rgba(145, 164, 188, 0.20),
		8rpx 22rpx 52rpx rgba(76, 98, 128, 0.18);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	isolation: isolate;
}

.editor-specular {
	position: absolute;
	inset: 0;
	z-index: 0;
	pointer-events: none;
	background: linear-gradient(
		135deg,
		rgba(255, 255, 255, 0.44) 0%,
		rgba(255, 255, 255, 0.10) 26%,
		transparent 56%
	);
}

.editor-header {
	position: relative;
	z-index: 2;
	padding: 28rpx 30rpx 18rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-bottom: 1px solid rgba(154, 172, 194, 0.18);
}

.editor-title {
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
}

.editor-body {
	position: relative;
	z-index: 2;
	width: 100%;
	max-height: 62vh;
}

.editor-body-inner {
	padding: 22rpx 30rpx 16rpx;
}

.field-group {
	margin-bottom: 22rpx;

	&.is-last {
		margin-bottom: 6rpx;
	}
}

.field-row-2 {
	display: flex;
	gap: 16rpx;
}

.flex-1 {
	flex: 1;
	min-width: 0;
}

.field-label-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 10rpx;
}

.field-label {
	display: block;
	font-size: 23rpx;
	font-weight: 600;
	color: #364557;
	margin-bottom: 10rpx;
}

.field-label-row .field-label {
	margin-bottom: 0;
}

.field-hint {
	font-size: 20rpx;
	color: #6B7D92;
}

.glass-input {
	display: block;
	width: 100%;
	height: 76rpx;
	padding: 0 22rpx;
	box-sizing: border-box;
	border-radius: 20rpx;
	font-size: 26rpx;
	color: #202A36;
	background: linear-gradient(
		140deg,
		rgba(229, 238, 249, 0.56) 0%,
		rgba(248, 251, 255, 0.74) 100%
	);
	border-top: 1px solid rgba(154, 172, 194, 0.24);
	border-left: 1px solid rgba(154, 172, 194, 0.20);
	border-right: 1px solid rgba(255, 255, 255, 0.86);
	border-bottom: 1px solid rgba(255, 255, 255, 0.92);
	box-shadow: inset 1rpx 2rpx 6rpx rgba(118, 138, 164, 0.08);
}

.glass-placeholder {
	color: #93A0B2;
	font-size: 24rpx;
}

.chip-grid-7 {
	display: grid;
	grid-template-columns: repeat(7, minmax(0, 1fr));
	gap: 10rpx;
}

.chip-grid-5 {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: 10rpx;
}

.glass-chip {
	height: 64rpx;
	border-radius: 18rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.76) 0%,
		rgba(236, 244, 253, 0.48) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(154, 172, 194, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.14s ease;

	&:active {
		transform: scale(0.95);
	}

	&.is-selected {
		background: linear-gradient(138deg, #556B85 0%, #3A4C63 100%);
		border-top-color: rgba(255, 255, 255, 0.40);
		border-left-color: rgba(255, 255, 255, 0.30);
		border-right-color: rgba(34, 46, 62, 0.28);
		border-bottom-color: rgba(28, 40, 54, 0.36);
		box-shadow:
			inset 1px 1px 0 rgba(255, 255, 255, 0.30),
			2rpx 5rpx 12rpx rgba(60, 80, 108, 0.22);

		.glass-chip-text {
			color: #F7FAFE;
			font-weight: 600;
		}
	}
}

.glass-chip-text {
	font-size: 23rpx;
	color: #2E3B4B;
	font-weight: 500;
}

.step-row {
	margin-top: 12rpx;
	display: flex;
	gap: 12rpx;
}

.step-chip {
	flex: 1;
	height: 60rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.74) 0%,
		rgba(236, 244, 253, 0.48) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.90);
	border-left: 1px solid rgba(255, 255, 255, 0.84);
	border-right: 1px solid rgba(154, 172, 194, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);
	display: flex;
	align-items: center;
	justify-content: center;

	&.is-selected {
		background: linear-gradient(
			135deg,
			rgba(208, 226, 246, 0.82) 0%,
			rgba(190, 212, 238, 0.66) 100%
		);
		border-right-color: rgba(132, 164, 196, 0.34);
		border-bottom-color: rgba(132, 164, 196, 0.38);

		.step-chip-text {
			color: #223E5B;
			font-weight: 600;
		}
	}

	&.is-disabled {
		opacity: 0.42;
	}
}

.step-chip-text {
	font-size: 22rpx;
	color: #4D5E72;
}

.preset-weeks-row {
	margin-top: 12rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 10rpx;
}

.mini-pill {
	padding: 8rpx 18rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.68);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);

	&:active {
		transform: scale(0.95);
	}
}

.mini-pill-text {
	font-size: 21rpx;
	color: #41556C;
	font-weight: 500;
}

.auto-pill {
	padding: 6rpx 16rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.72);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);

	&.is-selected {
		background: linear-gradient(138deg, #556B85 0%, #3A4C63 100%);
		border-color: rgba(255, 255, 255, 0.36);

		.auto-pill-text {
			color: #F7FAFE;
		}
	}
}

.auto-pill-text {
	font-size: 20rpx;
	font-weight: 500;
	color: #4D6076;
}

.swatch-grid-8 {
	display: grid;
	grid-template-columns: repeat(8, minmax(0, 1fr));
	align-items: center;
	justify-items: center;
	gap: 8rpx;
	padding: 4rpx 0;
}

.color-swatch {
	width: 54rpx;
	height: 54rpx;
	border-radius: 999rpx;
	border-width: 1.5px;
	border-style: solid;
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
		2rpx 4rpx 10rpx rgba(108, 128, 154, 0.14);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.15s ease;

	&.is-selected {
		transform: scale(1.1);
	}
}

.editor-footer {
	position: relative;
	z-index: 2;
	padding: 16rpx 30rpx 26rpx;
	display: flex;
	gap: 16rpx;
	border-top: 1px solid rgba(154, 172, 194, 0.14);
}

.cancel-btn {
	flex: 1;
	height: 82rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.78) 0%,
		rgba(236, 244, 253, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	display: flex;
	align-items: center;
	justify-content: center;
}

.cancel-btn-text {
	font-size: 26rpx;
	font-weight: 500;
	color: #46576B;
}

.save-btn {
	flex: 1.6;
	height: 82rpx;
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

	&:active {
		transform: scale(0.975);
	}
}

.save-btn-text {
	font-size: 27rpx;
	font-weight: 500;
	color: #F7FAFE;
	letter-spacing: 1rpx;
}
</style>
