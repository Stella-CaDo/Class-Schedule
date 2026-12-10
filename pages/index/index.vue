<template>
	<view class="page-root" :style="{ backgroundColor: activePreset.baseColor }">
		<!-- 调优后的默认渐变模糊 / 自定义相册壁纸背景层（模糊 ↔ 透明平滑过渡） -->
		<view class="ambient-blur-backdrop" aria-hidden="true">
			<image
				v-if="appearance.wallpaperUrl"
				class="wallpaper-bg-img"
				:src="appearance.wallpaperUrl"
				mode="aspectFill"
				:style="blurLayerStyle"
			/>
			<view v-else class="ambient-mesh-layer" :style="blurLayerStyle">
				<view
					class="ambient-blob blob-glacier"
					:style="{ background: activePreset.blobs[0] }"
				></view>
				<view
					class="ambient-blob blob-lilac"
					:style="{ background: activePreset.blobs[1] }"
				></view>
				<view
					class="ambient-blob blob-mint"
					:style="{ background: activePreset.blobs[2] }"
				></view>
				<view
					class="ambient-blob blob-rose"
					:style="{ background: activePreset.blobs[3] }"
				></view>
			</view>
			<view class="ambient-frost-veil" :style="veilLayerStyle"></view>
		</view>

		<!-- 系统状态栏安全占位 -->
		<view
			class="status-bar-safe"
			:class="{ 'is-minimal-status': isMinimalActive }"
			:style="{ height: statusBarHeight + 'px' }"
		></view>

		<!-- 顶部可抽屉式向上推回的毛玻璃壳层：功能栏 + 月份与一~日表头 -->
		<view
			class="drawer-header-wrap"
			:class="{ 'is-collapsed': isMinimalActive }"
		>
			<view class="glass-header-shell" :class="{ 'is-empty-header': !hasSchedule }">
				<!-- 顶部导航栏：周次胶囊 + 简 / + / 调色盘 / 导入 -->
				<view class="top-bar">
					<view class="week-trigger" @tap="openWeekSheet">
						<text class="week-title">第 {{ selectedWeek }} 周</text>
						<view class="week-caret-wrap" :class="{ 'is-open': weekSheetVisible }">
							<GlassIcon name="chevron-down" :size="26" color="#495A6E" />
						</view>
						<view
							class="back-today-slot"
							:class="{ 'is-visible': isViewingOtherWeek }"
						>
							<view
								class="back-today-pill"
								:class="{ 'is-visible': isViewingOtherWeek }"
								@tap.stop="jumpBackToCurrentWeek"
							>
								<text class="back-today-text">回本周</text>
							</view>
						</view>
					</view>

					<view class="top-actions">
						<view
							v-if="hasSchedule"
							class="circle-action-btn"
							@tap="toggleMinimalMode"
						>
							<text class="minimal-char">简</text>
						</view>
						<view class="circle-action-btn" @tap="openCreateCourse">
							<GlassIcon name="plus" :size="26" color="#2D3F54" />
						</view>
						<view class="circle-action-btn" @tap="appearanceSheetVisible = true">
							<GlassIcon name="palette" :size="26" color="#2D3F54" />
						</view>
						<view class="import-pill" @tap="goToImport">
							<GlassIcon name="import" :size="24" color="#354A62" />
							<text class="import-pill-text">导入</text>
						</view>
					</view>
				</view>

				<!-- 统一 7 列星期 + 纯日期表头（保留左上角月份，无“周”字、无日期月份前缀） -->
				<view v-if="hasSchedule" class="day-header-grid">
					<view class="month-corner">
						<text class="month-text">{{ headerMonthText }}</text>
					</view>
					<view
						v-for="item in weekHeaderDays"
						:key="item.day"
						class="day-header-cell"
					>
						<view class="day-pill" :class="{ 'is-today': item.isToday }">
							<text class="day-name">{{ item.label }}</text>
							<text class="day-date">{{ item.dateText }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 极简模式开启后：右上角（状态栏下方）悬浮极淡「简」恢复小圆钮 -->
		<view
			v-if="isMinimalActive"
			class="minimal-float-btn"
			:style="{ top: statusBarHeight + 8 + 'px' }"
			@tap="toggleMinimalMode"
		>
			<text class="minimal-float-text">简</text>
		</view>

		<!-- 空状态：无本地课表时展示 3 步引导卡片 + 导入按钮 -->
		<EmptyOnboarding v-if="!hasSchedule" @go-import="goToImport" />

		<!-- 有课表：统一 5 大节 × 7 列满屏自适应 CSS Grid 主体（支持轻玻璃换页左右滑屏切周） -->
		<view
			v-else
			class="schedule-body"
			@touchstart="onGridTouchStart"
			@touchmove="onGridTouchMove"
			@touchend="onGridTouchEnd"
			@touchcancel="onGridTouchEnd"
		>
			<view
				class="timetable-grid"
				:class="{
					'is-instant': weekTransitionInstant,
					'is-exiting': weekSlidePhase === 'exiting'
				}"
				:style="timetableGridStyle"
			>
				<!-- 左侧 1~5 大节与作息时间列 -->
				<view
					v-for="slot in timeSlots"
					:key="'node_' + slot.node"
					class="node-cell"
					:class="{
						'is-live-slot': slot.node === liveSlotNode,
						'is-next-slot': slot.node === nextSlotNode
					}"
					:style="{ gridColumn: 1, gridRow: slot.node }"
				>
					<view class="node-num-row">
						<view v-if="slot.node === liveSlotNode" class="live-pulse-dot"></view>
						<view v-else-if="slot.node === nextSlotNode" class="next-slot-dot"></view>
						<text class="node-num">{{ slot.node }}</text>
					</view>
					<text class="node-time">{{ slot.start }}</text>
					<text class="node-time">{{ slot.end }}</text>
				</view>

				<!-- 5 × 7 统一柔光玻璃细格线背景层 -->
				<template v-for="slot in timeSlots" :key="'row_' + slot.node">
					<view
						v-for="dayItem in weekHeaderDays"
						:key="'bg_' + slot.node + '_' + dayItem.day"
						class="grid-bg-cell"
						:style="{ gridColumn: dayItem.day + 1, gridRow: slot.node }"
					></view>
				</template>

				<!-- 课程卡片层：预计算样式与实时状态，避免手势帧中重复计算 -->
				<view
					v-for="card in renderedGridCards"
					:key="card.cardId"
					:id="'slot_' + card.cardId"
					class="course-slot"
					:style="card.slotStyle"
					@tap="openCourseDetail(card, $event)"
				>
					<view
						class="course-card-shell"
						:class="{ 'has-flowing-rim': card.liveState === 'upcoming' }"
					>
						<!-- 仅「下一节」课程外圈：低饱和柔光沿卡片轮廓流光环绕 -->
						<view
							v-if="card.liveState === 'upcoming'"
							class="flowing-rim-aura"
							aria-hidden="true"
						></view>

						<!-- Layer 1：基底磨砂层 -->
						<view
							class="course-card"
							:class="{
								'is-inactive-card': !card.isActive,
								'is-live-course': card.liveState === 'in_class',
								'is-next-course': card.liveState === 'upcoming'
							}"
							:style="card.baseStyle"
						>
							<!-- Layer 2：流光折射层 -->
							<view
								v-if="card.isActive"
								class="card-layer-iridescence"
								:style="card.iridescenceStyle"
							></view>

							<!-- Layer 3：左上光源高光倒角层 -->
							<view
								class="card-layer-specular"
								:style="card.specularStyle"
							></view>

							<!-- Layer 4：内容承载层 -->
							<view class="card-layer-content">
								<view
									v-if="card.liveState"
									class="live-status-pill"
									:class="card.liveState === 'in_class' ? 'is-ongoing' : 'is-upcoming'"
								>
									<view
										v-if="card.liveState === 'in_class'"
										class="live-status-dot"
									></view>
									<text class="live-status-text">
										{{ card.liveState === 'in_class' ? '上课中' : '下一节' }}
									</text>
								</view>

								<text
									class="course-name"
									:class="[
										card.step >= 2 ? 'clamp-4' : 'clamp-3',
										{ 'is-inactive-text': !card.isActive }
									]"
									:style="{ color: card.palette.titleColor }"
								>
									{{ card.primary.name }}
								</text>

								<text
									v-if="card.primary.classroom"
									class="course-room"
									:class="{ 'is-inactive-room': !card.isActive }"
									:style="{ color: card.palette.subColor }"
								>
									@{{ card.primary.classroom }}
								</text>

								<text
									v-if="card.displayTeacher"
									class="course-teacher"
									:class="{ 'is-inactive-room': !card.isActive }"
									:style="{ color: card.palette.subColor }"
								>
									{{ card.displayTeacher }}
								</text>

								<!-- 卡片底部信息区：跨 2 大节显示周次 + 非本周标记 + 右下角 +N 冲突角标 -->
								<view
									v-if="card.showBottomWeeks || !card.isActive || card.conflictCount > 0"
									class="card-bottom-area"
								>
									<text
										v-if="card.showBottomWeeks"
										class="course-weeks"
										:class="{ 'is-inactive-room': !card.isActive }"
										:style="{ color: card.palette.subColor }"
									>
										{{ card.displayWeeks }}
									</text>

									<view v-if="!card.isActive" class="inactive-tag">
										<text class="inactive-tag-text">非本周</text>
									</view>

									<view v-if="card.conflictCount > 0" class="conflict-badge-row">
										<view class="conflict-badge" :style="card.badgeStyle">
											<text class="conflict-badge-text">+{{ card.conflictCount }}</text>
										</view>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 左右滑屏切周轻量浮标提示 -->
		<view v-if="swipeHintText" class="swipe-week-toast">
			<text class="swipe-week-toast-text">{{ swipeHintText }}</text>
		</view>

		<!-- 周次切换 + 开学日期设置面板 -->
		<WeekPickerSheet
			:visible="weekSheetVisible"
			:selected-week="selectedWeek"
			:actual-current-week="actualCurrentWeek"
			:max-weeks="maxWeeks"
			:semester-start-date="semesterStartDate"
			:top-inset="statusBarHeight"
			@close="weekSheetVisible = false"
			@select-week="onSelectWeek"
			@change-start-date="onChangeSemesterStart"
		/>

		<!-- 课程完整详情弹窗（方案 1：原位浮起展开） -->
		<CourseDetailModal
			:visible="detailModalVisible"
			:card="activeDetailCard"
			:origin="detailOrigin"
			@close="detailModalVisible = false"
			@edit-course="onEditCourse"
			@delete-course="onDeleteCourse"
		/>

		<!-- 手动添加 / 编辑课程弹窗 -->
		<CourseEditorModal
			:visible="editorVisible"
			:course="editingCourse"
			:default-week="selectedWeek"
			:max-weeks="maxWeeks"
			@close="editorVisible = false"
			@save="onSaveManualCourse"
		/>

		<!-- 背景外观浮层 -->
		<AppearanceSheet
			:visible="appearanceSheetVisible"
			:appearance="appearance"
			@close="appearanceSheetVisible = false"
			@update="onUpdateAppearance"
		/>

		<!-- 主题化毛玻璃删除确认弹窗 -->
		<GlassConfirmModal
			:visible="deleteConfirmVisible"
			title="删除这门课程？"
			:highlight-text="pendingDeleteCourse ? pendingDeleteCourse.name : ''"
			message="移出后可随时重新导入或手动添加"
			cancel-text="还是学一下吧"
			confirm-text="这课不上了"
			icon="trash"
			:danger="true"
			@cancel="cancelDeleteCourse"
			@confirm="confirmDeleteCourse"
		/>
	</view>
</template>

<script setup>
import { ref, computed, getCurrentInstance, onBeforeUnmount } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { SCHOOL_CONFIG, TIME_SLOTS } from '@/config/school.js';
import { buildGlassCardBaseStyle } from '@/config/palette.js';
import {
	OPTIMAL_BLUR_CONFIG,
	getBackgroundPreset
} from '@/config/appearance.js';
import {
	loadSchedule,
	saveSchedule,
	loadSemesterStartDate,
	saveSemesterStartDate,
	loadAppearance,
	saveAppearance
} from '@/utils/storage.js';
import {
	calculateCurrentWeek,
	getWeekHeaderDays,
	getCurrentTimeSlotStatus,
	normalizeToMonday
} from '@/utils/date.js';
import { buildWeekGridCards } from '@/utils/schedule.js';
import GlassIcon from '@/components/GlassIcon.vue';
import EmptyOnboarding from '@/components/EmptyOnboarding.vue';
import WeekPickerSheet from '@/components/WeekPickerSheet.vue';
import CourseDetailModal from '@/components/CourseDetailModal.vue';
import CourseEditorModal from '@/components/CourseEditorModal.vue';
import AppearanceSheet from '@/components/AppearanceSheet.vue';
import GlassConfirmModal from '@/components/GlassConfirmModal.vue';

const instance = getCurrentInstance();

const statusBarHeight = ref(24);
const windowWidthPx = ref(375);
const windowHeightPx = ref(720);
const maxWeeks = SCHOOL_CONFIG.maxWeeks || 20;
const timeSlots = TIME_SLOTS;

const courses = ref([]);
const scheduleMeta = ref({});
const semesterStartDate = ref(loadSemesterStartDate());
const actualCurrentWeek = ref(1);
const selectedWeek = ref(1);
const hasUserManuallySwitchedWeek = ref(false);

const appearance = ref(loadAppearance());
const appearanceSheetVisible = ref(false);

const nowTimestamp = ref(Date.now());
let clockTimer = null;

const weekSheetVisible = ref(false);
const detailModalVisible = ref(false);
const activeDetailCard = ref(null);
const detailOrigin = ref({ dx: 0, dy: 24, sx: 0.36, sy: 0.36 });
const editorVisible = ref(false);
const editingCourse = ref(null);
const deleteConfirmVisible = ref(false);
const pendingDeleteCourse = ref(null);

// 左右滑屏「轻玻璃换页」动效状态
const weekSlidePhase = ref('idle'); // 'idle' | 'dragging' | 'exiting' | 'entering'
const weekTransitionInstant = ref(false);
const swipeOffsetX = ref(0);
const swipeScale = ref(1);
const swipeOpacity = ref(1);
const swipeHintText = ref('');
let swipeStartX = 0;
let swipeStartY = 0;
let swipeStartTime = 0;
let swipeAxisLocked = '';
let swipeHintTimer = null;
let weekAnimTimer1 = null;
let weekAnimTimer2 = null;

const hasSchedule = computed(() => courses.value.length > 0);

const isMinimalActive = computed(
	() => hasSchedule.value && Boolean(appearance.value.minimalMode)
);

const isViewingOtherWeek = computed(
	() => selectedWeek.value !== actualCurrentWeek.value
);

const isViewingCurrentWeek = computed(
	() => selectedWeek.value === actualCurrentWeek.value
);

const activePreset = computed(() =>
	getBackgroundPreset(appearance.value.presetId)
);

const blurLayerStyle = computed(() => {
	let px = OPTIMAL_BLUR_CONFIG.gradientBlurPx;
	if (appearance.value.wallpaperUrl) {
		px =
			appearance.value.wallpaperStyle === 'clear'
				? OPTIMAL_BLUR_CONFIG.wallpaperClearPx
				: OPTIMAL_BLUR_CONFIG.wallpaperBlurPx;
	}
	const blurVal = `blur(${px}px)`;
	return {
		filter: blurVal,
		WebkitFilter: blurVal
	};
});

const veilLayerStyle = computed(() => {
	let bg = OPTIMAL_BLUR_CONFIG.gradientVeil;
	if (appearance.value.wallpaperUrl) {
		bg =
			appearance.value.wallpaperStyle === 'clear'
				? OPTIMAL_BLUR_CONFIG.wallpaperClearVeil
				: OPTIMAL_BLUR_CONFIG.wallpaperBlurVeil;
	}
	return { background: bg };
});

const weekHeaderDays = computed(() =>
	getWeekHeaderDays(semesterStartDate.value, selectedWeek.value)
);

const headerMonthText = computed(() => {
	const firstDay = weekHeaderDays.value[0];
	return firstDay ? `${firstDay.month}月` : '';
});

const gridCards = computed(() =>
	buildWeekGridCards(courses.value, selectedWeek.value)
);

const timetableGridStyle = computed(() => ({
	gridTemplateRows: `repeat(${timeSlots.length}, minmax(0, 1fr))`,
	transform: `translate3d(${swipeOffsetX.value}px, 0, 0) scale(${swipeScale.value})`,
	opacity: swipeOpacity.value
}));

// 当前正在上课 / 下一节时间轴推算
const timeSlotStatus = computed(() =>
	getCurrentTimeSlotStatus(timeSlots, new Date(nowTimestamp.value))
);

// 推算今天「下一节真实要上的课程卡片」
const nextUpcomingCard = computed(() => {
	if (!isViewingCurrentWeek.value) return null;
	const now = new Date(nowTimestamp.value);
	const nowMin = now.getHours() * 60 + now.getMinutes();
	const todayDay = timeSlotStatus.value.todayDay;

	let earliest = null;
	for (const card of gridCards.value) {
		if (!card.isActive || card.day !== todayDay) continue;
		const slot = timeSlots[card.startNode - 1];
		if (!slot) continue;
		const [h, m] = slot.start.split(':').map((n) => parseInt(n, 10));
		if (h * 60 + m > nowMin) {
			if (!earliest || card.startNode < earliest.startNode) {
				earliest = card;
			}
		}
	}
	return earliest;
});

const liveSlotNode = computed(() =>
	isViewingCurrentWeek.value ? timeSlotStatus.value.activeNode : null
);

const nextSlotNode = computed(() => {
	if (!isViewingCurrentWeek.value) return null;
	if (nextUpcomingCard.value) {
		return nextUpcomingCard.value.startNode !== liveSlotNode.value
			? nextUpcomingCard.value.startNode
			: null;
	}
	return timeSlotStatus.value.mode === 'upcoming'
		? timeSlotStatus.value.nextNode
		: null;
});

// 预计算每张卡片的全部内联样式与实时状态，大幅降低滑动帧渲染开销
const renderedGridCards = computed(() => {
	const isCurWeek = isViewingCurrentWeek.value;
	const todayDay = timeSlotStatus.value.todayDay;
	const activeNode = timeSlotStatus.value.activeNode;
	const nextCardId = nextUpcomingCard.value ? nextUpcomingCard.value.cardId : '';

	return gridCards.value.map((card) => {
		let liveState = '';
		if (isCurWeek && card.isActive && card.day === todayDay) {
			if (
				activeNode !== null &&
				activeNode >= card.startNode &&
				activeNode < card.startNode + card.step
			) {
				liveState = 'in_class';
			} else if (nextCardId && card.cardId === nextCardId) {
				liveState = 'upcoming';
			}
		}

		const rawTeacher = String((card.primary && card.primary.teacher) || '').trim();
		const displayTeacher = rawTeacher && rawTeacher !== '待定' ? rawTeacher : '';
		const rawWeeks = String((card.primary && card.primary.weeksText) || '').trim();
		const displayWeeks = rawWeeks && rawWeeks !== '未标明周次' ? rawWeeks : '';
		const showBottomWeeks = card.step >= 2 && Boolean(displayWeeks);

		return {
			...card,
			liveState,
			displayTeacher,
			displayWeeks,
			showBottomWeeks,
			slotStyle: {
				gridColumn: card.day + 1,
				gridRow: `${card.startNode} / span ${card.step}`
			},
			baseStyle: buildGlassCardBaseStyle(card.palette),
			iridescenceStyle: { backgroundImage: card.palette.iridescence },
			specularStyle: {
				backgroundImage: card.palette.specularSheen,
				boxShadow: card.palette.innerBevel
			},
			badgeStyle:
				card.conflictCount > 0
					? {
							backgroundColor: card.palette.badgeBg,
							borderColor: card.palette.badgeBorder,
							color: card.palette.badgeText
						}
					: null
		};
	});
});

function toggleMinimalMode() {
	appearance.value = saveAppearance({
		...appearance.value,
		minimalMode: !appearance.value.minimalMode
	});
}

function clearWeekAnimTimers() {
	if (weekAnimTimer1) {
		clearTimeout(weekAnimTimer1);
		weekAnimTimer1 = null;
	}
	if (weekAnimTimer2) {
		clearTimeout(weekAnimTimer2);
		weekAnimTimer2 = null;
	}
}

function showSwipeHint(text) {
	if (swipeHintTimer) clearTimeout(swipeHintTimer);
	swipeHintText.value = text;
	swipeHintTimer = setTimeout(() => {
		swipeHintText.value = '';
		swipeHintTimer = null;
	}, 900);
}

/**
 * 轻玻璃换页切周动效：当前页微缩滑出 -> 切换周次 -> 新周次从对侧柔焦弹性浮入
 * @param {1 | -1} delta +1 下一周，-1 上一周
 */
function animateSwitchWeek(delta) {
	const nextWeek = selectedWeek.value + delta;
	if (nextWeek < 1) {
		weekTransitionInstant.value = false;
		weekSlidePhase.value = 'idle';
		swipeOffsetX.value = 0;
		swipeScale.value = 1;
		swipeOpacity.value = 1;
		showSwipeHint('已是第 1 周');
		return;
	}
	if (nextWeek > maxWeeks) {
		weekTransitionInstant.value = false;
		weekSlidePhase.value = 'idle';
		swipeOffsetX.value = 0;
		swipeScale.value = 1;
		swipeOpacity.value = 1;
		showSwipeHint('已是最后一周');
		return;
	}

	clearWeekAnimTimers();

	// 阶段 1：当前周顺势微缩滑出（110ms）
	weekTransitionInstant.value = false;
	weekSlidePhase.value = 'exiting';
	swipeOffsetX.value = delta > 0 ? -52 : 52;
	swipeScale.value = 0.968;
	swipeOpacity.value = 0;

	weekAnimTimer1 = setTimeout(() => {
		// 阶段 2：无过渡切周并瞬间摆放到对侧准备滑入
		selectedWeek.value = nextWeek;
		hasUserManuallySwitchedWeek.value = nextWeek !== actualCurrentWeek.value;
		showSwipeHint(`第 ${nextWeek} 周`);

		weekTransitionInstant.value = true;
		weekSlidePhase.value = 'entering';
		swipeOffsetX.value = delta > 0 ? 48 : -48;
		swipeScale.value = 0.978;
		swipeOpacity.value = 0;

		// 阶段 3：下一帧柔焦弹性滑入归位
		weekAnimTimer2 = setTimeout(() => {
			weekTransitionInstant.value = false;
			weekSlidePhase.value = 'idle';
			swipeOffsetX.value = 0;
			swipeScale.value = 1;
			swipeOpacity.value = 1;
			weekAnimTimer2 = null;
		}, 24);
		weekAnimTimer1 = null;
	}, 115);
}

function onGridTouchStart(e) {
	if (weekSlidePhase.value === 'exiting' || weekSlidePhase.value === 'entering') return;
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	swipeStartX = touch.clientX;
	swipeStartY = touch.clientY;
	swipeStartTime = Date.now();
	swipeAxisLocked = '';
}

function onGridTouchMove(e) {
	if (weekSlidePhase.value === 'exiting' || weekSlidePhase.value === 'entering') return;
	const touch = e && e.touches && e.touches[0];
	if (!touch) return;
	const dx = touch.clientX - swipeStartX;
	const dy = touch.clientY - swipeStartY;

	if (!swipeAxisLocked) {
		if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
		if (Math.abs(dx) > Math.abs(dy) * 1.2) {
			swipeAxisLocked = 'x';
			weekTransitionInstant.value = true;
			weekSlidePhase.value = 'dragging';
		} else {
			swipeAxisLocked = 'y';
			return;
		}
	}

	if (swipeAxisLocked !== 'x') return;

	const atLeftEdge = selectedWeek.value <= 1 && dx > 0;
	const atRightEdge = selectedWeek.value >= maxWeeks && dx < 0;
	const damping = atLeftEdge || atRightEdge ? 0.16 : 0.44;
	const clamped = Math.max(-92, Math.min(92, dx * damping));
	const ratio = Math.min(1, Math.abs(clamped) / 92);

	swipeOffsetX.value = Number(clamped.toFixed(1));
	swipeScale.value = Number((1 - ratio * 0.022).toFixed(4));
	swipeOpacity.value = Number((1 - ratio * 0.18).toFixed(3));
}

function onGridTouchEnd() {
	if (swipeAxisLocked !== 'x') {
		swipeAxisLocked = '';
		return;
	}

	const offset = swipeOffsetX.value;
	const elapsed = Math.max(1, Date.now() - swipeStartTime);
	const velocity = Math.abs(offset) / elapsed;
	swipeAxisLocked = '';

	const shouldTrigger = Math.abs(offset) >= 28 || (Math.abs(offset) >= 16 && velocity > 0.22);
	if (shouldTrigger) {
		animateSwitchWeek(offset < 0 ? 1 : -1);
	} else {
		weekTransitionInstant.value = false;
		weekSlidePhase.value = 'idle';
		swipeOffsetX.value = 0;
		swipeScale.value = 1;
		swipeOpacity.value = 1;
	}
}

function refreshData(resetToActualWeek = false) {
	nowTimestamp.value = Date.now();
	appearance.value = loadAppearance();
	semesterStartDate.value = loadSemesterStartDate();
	const weekInfo = calculateCurrentWeek(semesterStartDate.value, maxWeeks);
	actualCurrentWeek.value = weekInfo.currentWeek;

	if (resetToActualWeek || !hasUserManuallySwitchedWeek.value) {
		selectedWeek.value = weekInfo.currentWeek;
	}

	const saved = loadSchedule();
	courses.value = saved && Array.isArray(saved.courses) ? saved.courses : [];
	scheduleMeta.value = (saved && saved.meta) || {};
}

onLoad(() => {
	try {
		const sys = uni.getSystemInfoSync();
		statusBarHeight.value = sys.statusBarHeight || 0;
		windowWidthPx.value = sys.windowWidth || 375;
		windowHeightPx.value = sys.windowHeight || 720;
	} catch (e) {
		statusBarHeight.value = 0;
	}
	refreshData(true);
	clockTimer = setInterval(() => {
		nowTimestamp.value = Date.now();
	}, 60000);
});

onShow(() => {
	refreshData(false);
});

onBeforeUnmount(() => {
	if (clockTimer) clearInterval(clockTimer);
	if (swipeHintTimer) clearTimeout(swipeHintTimer);
	clearWeekAnimTimers();
});

function openWeekSheet() {
	weekSheetVisible.value = true;
}

function onSelectWeek(week) {
	selectedWeek.value = week;
	hasUserManuallySwitchedWeek.value = week !== actualCurrentWeek.value;
	weekSheetVisible.value = false;
}

function jumpBackToCurrentWeek() {
	selectedWeek.value = actualCurrentWeek.value;
	hasUserManuallySwitchedWeek.value = false;
}

function onChangeSemesterStart(pickedDate) {
	const monday = normalizeToMonday(pickedDate);
	semesterStartDate.value = monday;
	saveSemesterStartDate(monday);

	const weekInfo = calculateCurrentWeek(monday, maxWeeks);
	actualCurrentWeek.value = weekInfo.currentWeek;
	selectedWeek.value = weekInfo.currentWeek;
	hasUserManuallySwitchedWeek.value = false;

	uni.showToast({
		title:
			monday === pickedDate
				? `已更新为第 ${weekInfo.currentWeek} 周`
				: `已对齐至周一 ${monday}`,
		icon: 'none'
	});
}

function openCourseDetail(card, evt) {
	const winW = windowWidthPx.value || 375;
	const winH = windowHeightPx.value || 720;

	const tapX = evt && evt.detail && typeof evt.detail.x === 'number' ? evt.detail.x : winW / 2;
	const tapY = evt && evt.detail && typeof evt.detail.y === 'number' ? evt.detail.y : winH / 2;
	const fallbackOrigin = {
		dx: Math.round(tapX - winW / 2),
		dy: Math.round(tapY - winH / 2),
		sx: 0.34,
		sy: 0.34
	};

	const proxy = instance && instance.proxy;
	const query = proxy ? uni.createSelectorQuery().in(proxy) : uni.createSelectorQuery();
	query
		.select('#slot_' + card.cardId)
		.boundingClientRect((rect) => {
			if (rect && rect.width > 0 && rect.height > 0) {
				const cx = rect.left + rect.width / 2;
				const cy = rect.top + rect.height / 2;
				const targetModalW = Math.min(winW * 0.85, 320);
				const targetModalH = Math.min(winH * 0.56, 360);
				detailOrigin.value = {
					dx: Math.round(cx - winW / 2),
					dy: Math.round(cy - winH / 2),
					sx: Math.max(0.24, Math.min(0.55, Number((rect.width / targetModalW).toFixed(3)))),
					sy: Math.max(0.24, Math.min(0.58, Number((rect.height / targetModalH).toFixed(3))))
				};
			} else {
				detailOrigin.value = fallbackOrigin;
			}
			activeDetailCard.value = card;
			detailModalVisible.value = true;
		})
		.exec();
}

function openCreateCourse() {
	editingCourse.value = null;
	editorVisible.value = true;
}

function onEditCourse(course) {
	detailModalVisible.value = false;
	editingCourse.value = { ...course };
	editorVisible.value = true;
}

function onSaveManualCourse(courseData) {
	const idx = courses.value.findIndex((c) => c.id === courseData.id);
	const nextList = [...courses.value];
	const isEdit = idx !== -1;

	if (isEdit) {
		nextList.splice(idx, 1, courseData);
	} else {
		nextList.push(courseData);
	}

	courses.value = nextList;
	saveSchedule(nextList, {
		...scheduleMeta.value,
		source: scheduleMeta.value.source || 'manual'
	});
	editorVisible.value = false;
	editingCourse.value = null;

	uni.showToast({
		title: isEdit ? '课程已更新' : '已添加到课表',
		icon: 'none'
	});
}

function onDeleteCourse(course) {
	if (!course || !course.id) return;
	pendingDeleteCourse.value = course;
	deleteConfirmVisible.value = true;
}

function cancelDeleteCourse() {
	deleteConfirmVisible.value = false;
}

function confirmDeleteCourse() {
	const target = pendingDeleteCourse.value;
	deleteConfirmVisible.value = false;
	if (!target || !target.id) return;

	const nextList = courses.value.filter((c) => c.id !== target.id);
	courses.value = nextList;
	saveSchedule(nextList, scheduleMeta.value);
	detailModalVisible.value = false;
	activeDetailCard.value = null;
	uni.showToast({ title: '已移出课表', icon: 'none' });
}

function onUpdateAppearance(nextVal) {
	appearance.value = saveAppearance(nextVal);
}

function goToImport() {
	uni.navigateTo({
		url: '/pages/import/import'
	});
}
</script>

<style lang="scss" scoped>
.page-root {
	position: relative;
	width: 100%;
	height: 100vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	isolation: isolate;
}

.wallpaper-bg-img {
	position: absolute;
	inset: -32rpx;
	width: calc(100% + 64rpx);
	height: calc(100% + 64rpx);
	transform: scale(1.06) translateZ(0);
	transition: filter 0.30s ease, -webkit-filter 0.30s ease;
}

/* 状态栏安全占位 */
.status-bar-safe {
	position: relative;
	z-index: 12;
	width: 100%;
	flex-shrink: 0;
	background: linear-gradient(
		180deg,
		rgba(255, 255, 255, 0.72) 0%,
		rgba(250, 252, 255, 0.64) 100%
	);
	-webkit-backdrop-filter: blur(24px) saturate(148%);
	backdrop-filter: blur(24px) saturate(148%);
	transition: background 0.3s ease;

	&.is-minimal-status {
		background: transparent;
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}
}

/* 顶部抽屉推回容器 */
.drawer-header-wrap {
	position: relative;
	z-index: 10;
	flex-shrink: 0;
	max-height: 260rpx;
	opacity: 1;
	transform: translate3d(0, 0, 0);
	overflow: hidden;
	transition:
		max-height 0.36s cubic-bezier(0.32, 0.94, 0.42, 1),
		transform 0.34s cubic-bezier(0.32, 0.94, 0.42, 1),
		opacity 0.24s ease;

	&.is-collapsed {
		max-height: 0;
		opacity: 0;
		transform: translate3d(0, -100%, 0);
		pointer-events: none;
	}
}

/* 顶部一体化毛玻璃壳层 */
.glass-header-shell {
	background: linear-gradient(
		148deg,
		rgba(255, 255, 255, 0.72) 0%,
		rgba(244, 248, 254, 0.52) 100%
	);
	-webkit-backdrop-filter: blur(24px) saturate(148%);
	backdrop-filter: blur(24px) saturate(148%);
	border-bottom: 1px solid rgba(255, 255, 255, 0.80);
	box-shadow:
		inset 0 -1px 0 rgba(145, 164, 186, 0.14),
		0 10rpx 28rpx rgba(108, 128, 154, 0.08);

	&.is-empty-header {
		background: linear-gradient(
			148deg,
			rgba(255, 255, 255, 0.50) 0%,
			rgba(244, 248, 254, 0.34) 100%
		);
		border-bottom-color: rgba(255, 255, 255, 0.56);
		box-shadow: none;
	}
}

/* 极简模式右上角极淡悬浮「简」按钮 */
.minimal-float-btn {
	position: fixed;
	right: 22rpx;
	z-index: 60;
	width: 58rpx;
	height: 58rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.62) 0%,
		rgba(240, 246, 254, 0.40) 100%
	);
	-webkit-backdrop-filter: blur(14px) saturate(135%);
	backdrop-filter: blur(14px) saturate(135%);
	border-top: 1px solid rgba(255, 255, 255, 0.86);
	border-left: 1px solid rgba(255, 255, 255, 0.78);
	border-right: 1px solid rgba(152, 170, 192, 0.22);
	border-bottom: 1px solid rgba(146, 164, 188, 0.26);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.76),
		2rpx 5rpx 14rpx rgba(102, 122, 150, 0.12);
	opacity: 0.54;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		opacity: 0.96;
		transform: scale(0.92);
	}
}

.minimal-float-text {
	font-size: 24rpx;
	font-weight: 600;
	color: #36475C;
	line-height: 1;
}

/* 顶部栏 */
.top-bar {
	flex-shrink: 0;
	height: 94rpx;
	padding: 0 22rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10rpx;
}

.week-trigger {
	height: 64rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	padding: 0 16rpx 0 20rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.80) 0%,
		rgba(239, 246, 254, 0.52) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(154, 172, 194, 0.24);
	border-bottom: 1px solid rgba(146, 164, 188, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88),
		2rpx 6rpx 16rpx rgba(112, 132, 158, 0.11);
	transition: transform 0.18s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		transform: scale(0.96);
	}
}

.week-title {
	font-size: 31rpx;
	line-height: 1;
	font-weight: 600;
	color: #202A36;
	letter-spacing: 0.5rpx;
	white-space: nowrap;
	display: flex;
	align-items: center;
}

.week-caret-wrap {
	margin-left: 6rpx;
	height: 26rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.24s cubic-bezier(0.32, 1.15, 0.48, 1);

	&.is-open {
		transform: rotate(180deg);
	}
}

/* 「回本周」液态胶囊弹性吸附动效：外槽平滑延展，内胶囊带过冲弹簧吐出与磁吸收回 */
.back-today-slot {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	max-width: 0;
	margin-left: 0;
	overflow: hidden;
	pointer-events: none;
	transition:
		max-width 0.24s cubic-bezier(0.4, 0, 0.2, 1),
		margin-left 0.22s cubic-bezier(0.4, 0, 0.2, 1);

	&.is-visible {
		max-width: 108rpx;
		margin-left: 8rpx;
		pointer-events: auto;
		transition:
			max-width 0.38s cubic-bezier(0.34, 1.38, 0.64, 1),
			margin-left 0.30s cubic-bezier(0.34, 1.28, 0.64, 1);
	}
}

.back-today-pill {
	flex-shrink: 0;
	height: 38rpx;
	padding: 0 13rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(
		135deg,
		rgba(212, 228, 246, 0.86) 0%,
		rgba(194, 214, 238, 0.70) 100%
	);
	border: 1px solid rgba(154, 178, 206, 0.24);
	border-top-color: rgba(255, 255, 255, 0.90);
	border-left-color: rgba(255, 255, 255, 0.84);
	opacity: 0;
	transform-origin: left center;
	transform: translate3d(-14rpx, 0, 0) scale(0.66);
	will-change: transform, opacity;
	transition:
		transform 0.22s cubic-bezier(0.4, 0, 0.2, 1),
		opacity 0.16s ease;

	&.is-visible {
		opacity: 1;
		transform: translate3d(0, 0, 0) scale(1);
		transition:
			transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1),
			opacity 0.22s ease;
	}

	&.is-visible:active {
		transform: translate3d(0, 0, 0) scale(0.90);
		transition: transform 0.12s ease;
	}
}

.back-today-text {
	display: block;
	font-size: 20rpx;
	line-height: 1;
	color: #2A4662;
	font-weight: 600;
	white-space: nowrap;
}

.top-actions {
	display: flex;
	align-items: center;
	gap: 10rpx;
	flex-shrink: 0;
}

.circle-action-btn {
	width: 62rpx;
	height: 62rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(238, 245, 254, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(150, 168, 192, 0.24);
	border-bottom: 1px solid rgba(142, 160, 186, 0.30);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88),
		2rpx 6rpx 16rpx rgba(108, 128, 156, 0.11);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.16s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		transform: scale(0.92);
	}
}

.minimal-char {
	font-size: 25rpx;
	font-weight: 600;
	color: #2D3F54;
	line-height: 1;
}

.import-pill {
	height: 62rpx;
	padding: 0 20rpx 0 16rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(238, 245, 254, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(150, 168, 192, 0.24);
	border-bottom: 1px solid rgba(142, 160, 186, 0.30);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88),
		2rpx 6rpx 16rpx rgba(108, 128, 156, 0.11);
	display: flex;
	align-items: center;
	gap: 6rpx;
	transition: transform 0.16s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		transform: scale(0.95);
	}
}

.import-pill-text {
	font-size: 23rpx;
	font-weight: 500;
	color: #24303E;
	white-space: nowrap;
}

/* 统一 7 列星期 + 纯日期表头 */
.day-header-grid {
	flex-shrink: 0;
	display: grid;
	grid-template-columns: 82rpx repeat(7, minmax(0, 1fr));
	align-items: center;
	padding: 2rpx 6rpx 12rpx 0;
}

.month-corner {
	display: flex;
	align-items: center;
	justify-content: center;
}

.month-text {
	font-size: 23rpx;
	color: #6B7B90;
	font-weight: 600;
}

.day-header-cell {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 4rpx;
}

.day-pill {
	width: 100%;
	max-width: 88rpx;
	padding: 8rpx 0;
	border-radius: 20rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 4rpx;
	border: 1px solid transparent;

	&.is-today {
		background: linear-gradient(138deg, #556C86 0%, #3C4E64 100%);
		border-top: 1px solid rgba(255, 255, 255, 0.44);
		border-left: 1px solid rgba(255, 255, 255, 0.34);
		border-right: 1px solid rgba(36, 48, 64, 0.28);
		border-bottom: 1px solid rgba(30, 42, 56, 0.36);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.34),
			2rpx 6rpx 14rpx rgba(60, 82, 108, 0.24);

		.day-name {
			color: #F7FAFE;
			font-weight: 600;
		}

		.day-date {
			color: rgba(235, 243, 252, 0.92);
			font-weight: 600;
		}
	}
}

.day-name {
	font-size: 26rpx;
	font-weight: 600;
	color: #2A3544;
	line-height: 1.15;
}

.day-date {
	font-size: 21rpx;
	font-weight: 500;
	color: #748499;
	line-height: 1.15;
}

/* 课表满屏自适应主体容器（5 大节严格铺满底部，不留多余空隙） */
.schedule-body {
	position: relative;
	z-index: 1;
	flex: 1;
	min-height: 0;
	width: 100%;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.timetable-grid {
	flex: 1;
	width: 100%;
	height: 100%;
	display: grid;
	grid-template-columns: 82rpx repeat(7, minmax(0, 1fr));
	padding-right: 6rpx;
	padding-bottom: 0;
	position: relative;
	contain: layout style;
	will-change: transform, opacity;
	transition:
		transform 0.28s cubic-bezier(0.22, 1.08, 0.36, 1),
		opacity 0.24s ease;

	&.is-exiting {
		transition:
			transform 0.115s cubic-bezier(0.4, 0, 1, 1),
			opacity 0.11s ease;
	}

	&.is-instant {
		transition: none;
	}
}

/* 左侧 1~5 大节次栏 */
.node-cell {
	z-index: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background: rgba(255, 255, 255, 0.34);
	-webkit-backdrop-filter: blur(12px);
	backdrop-filter: blur(12px);
	border-right: 1px solid rgba(255, 255, 255, 0.64);
	border-bottom: 1px solid rgba(154, 172, 194, 0.14);
	padding: 8rpx 2rpx;
	transition: background 0.24s ease;

	&.is-live-slot {
		background: linear-gradient(
			145deg,
			rgba(218, 236, 254, 0.72) 0%,
			rgba(202, 224, 248, 0.54) 100%
		);
		border-right-color: rgba(120, 162, 206, 0.52);

		.node-num {
			color: #1F3F60;
		}

		.node-time {
			color: #46688A;
			font-weight: 500;
		}
	}

	&.is-next-slot {
		background: rgba(232, 242, 252, 0.50);

		.node-num {
			color: #2B4866;
		}
	}
}

.node-num-row {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 5rpx;
	margin-bottom: 6rpx;
}

.live-pulse-dot {
	width: 10rpx;
	height: 10rpx;
	border-radius: 999rpx;
	background: #4E86B8;
	box-shadow: 0 0 0 4rpx rgba(78, 134, 184, 0.22);
	animation: pulseGlow 2.2s ease-in-out infinite;
}

.next-slot-dot {
	width: 8rpx;
	height: 8rpx;
	border-radius: 999rpx;
	background: #7A9EBF;
}

@keyframes pulseGlow {
	0%, 100% {
		opacity: 1;
		transform: scale(1);
	}
	50% {
		opacity: 0.55;
		transform: scale(0.84);
	}
}

.node-num {
	font-size: 28rpx;
	font-weight: 600;
	color: #2D3B4C;
	line-height: 1.25;
}

.node-time {
	font-size: 18rpx;
	color: #79889C;
	line-height: 1.32;
}

/* 统一玻璃细格线背景单元 */
.grid-bg-cell {
	z-index: 1;
	border-right: 1px solid rgba(255, 255, 255, 0.44);
	border-bottom: 1px solid rgba(154, 172, 194, 0.14);
}

/* 课程卡片外槽与流光环绕外壳 */
.course-slot {
	z-index: 2;
	padding: 6rpx;
	min-width: 0;
	min-height: 0;
	display: flex;
}

.course-card-shell {
	position: relative;
	flex: 1;
	min-width: 0;
	min-height: 0;
	display: flex;
	border-radius: 22rpx;

	&.has-flowing-rim {
		padding: 3.5rpx;
		overflow: hidden;
		isolation: isolate;
		box-shadow:
			0 0 18rpx rgba(146, 168, 214, 0.38),
			2rpx 6rpx 16rpx rgba(114, 136, 174, 0.16);
	}
}

/* 下一节专属：低饱和珠光丝带沿卡片外圈顺滑流光环绕 */
.flowing-rim-aura {
	position: absolute;
	top: 50%;
	left: 50%;
	width: 280%;
	height: 280%;
	z-index: 1;
	pointer-events: none;
	background: conic-gradient(
		from 0deg,
		rgba(255, 255, 255, 0.98) 0deg,
		rgba(168, 204, 246, 0.92) 55deg,
		rgba(208, 190, 244, 0.88) 125deg,
		rgba(244, 202, 218, 0.84) 195deg,
		rgba(176, 224, 226, 0.88) 265deg,
		rgba(255, 255, 255, 0.98) 360deg
	);
	transform: translate(-50%, -50%) rotate(0deg);
	animation: flowingRimSpin 4.2s linear infinite;
}

@keyframes flowingRimSpin {
	0% {
		transform: translate(-50%, -50%) rotate(0deg);
	}
	100% {
		transform: translate(-50%, -50%) rotate(360deg);
	}
}

@media (prefers-reduced-motion: reduce) {
	.live-pulse-dot,
	.flowing-rim-aura {
		animation: none;
	}
}

/* 四层标准化流光磨砂玻璃课表卡片 */
.course-card {
	position: relative;
	z-index: 2;
	flex: 1;
	min-width: 0;
	min-height: 0;
	border-radius: 20rpx;
	border-width: 1px;
	border-style: solid;
	-webkit-backdrop-filter: blur(16px) saturate(138%);
	backdrop-filter: blur(16px) saturate(138%);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	isolation: isolate;
	transition: transform 0.18s cubic-bezier(0.25, 1, 0.5, 1);

	&:active {
		transform: scale(0.958);
	}

	&.is-live-course {
		outline: 1.5px solid rgba(86, 132, 176, 0.54);
		outline-offset: -1.5px;
	}

	&.is-next-course {
		border-radius: 18.5rpx;
		box-shadow: none !important;
	}

	&.is-inactive-card {
		border-style: dashed;
		border-width: 1.2px;
		opacity: 0.76;
		filter: saturate(0.14);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
	}
}

.card-layer-iridescence {
	position: absolute;
	inset: 0;
	z-index: 1;
	pointer-events: none;
	border-radius: inherit;
}

.card-layer-specular {
	position: absolute;
	inset: 0;
	z-index: 2;
	pointer-events: none;
	border-radius: inherit;
}

.card-layer-content {
	position: relative;
	z-index: 3;
	flex: 1;
	width: 100%;
	min-width: 0;
	min-height: 0;
	padding: 10rpx 7rpx 8rpx;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.card-bottom-area {
	margin-top: auto;
	width: 100%;
	padding-top: 6rpx;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 4rpx;
	flex-shrink: 0;
}

.conflict-badge-row {
	width: 100%;
	display: flex;
	justify-content: flex-end;
}

.conflict-badge {
	min-width: 30rpx;
	height: 24rpx;
	padding: 0 7rpx;
	border-radius: 999rpx;
	border-width: 1px;
	border-style: solid;
	-webkit-backdrop-filter: blur(8px);
	backdrop-filter: blur(8px);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.86),
		1rpx 2rpx 6rpx rgba(104, 124, 150, 0.12);
	display: flex;
	align-items: center;
	justify-content: center;
}

.conflict-badge-text {
	font-size: 16rpx;
	font-weight: 600;
	line-height: 1;
}

.live-status-pill {
	margin-bottom: 6rpx;
	height: 28rpx;
	padding: 0 9rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 5rpx;

	&.is-ongoing {
		background: linear-gradient(135deg, rgba(80, 118, 156, 0.88) 0%, rgba(58, 88, 120, 0.88) 100%);
		border: 1px solid rgba(58, 88, 120, 0.25);
		border-top-color: rgba(255, 255, 255, 0.42);

		.live-status-text {
			color: #F7FAFE;
		}
	}

	&.is-upcoming {
		background: rgba(255, 255, 255, 0.82);
		border: 1px solid rgba(140, 164, 190, 0.28);
		border-top-color: rgba(255, 255, 255, 0.96);

		.live-status-text {
			color: #355474;
		}
	}
}

.live-status-dot {
	width: 7rpx;
	height: 7rpx;
	border-radius: 999rpx;
	background: #C6E6FF;
}

.live-status-text {
	display: block;
	font-size: 16rpx;
	font-weight: 600;
	line-height: 1;
}

.course-name {
	width: 100%;
	font-size: 21.5rpx;
	font-weight: 600;
	color: #202A36;
	line-height: 1.32;
	word-break: break-all;
	overflow: hidden;
	display: -webkit-box;
	-webkit-box-orient: vertical;
}

.clamp-3 {
	-webkit-line-clamp: 3;
}

.clamp-4 {
	-webkit-line-clamp: 4;
}

.is-inactive-text {
	font-weight: 500;
}

.course-room {
	width: 100%;
	margin-top: 6rpx;
	font-size: 18rpx;
	color: #536274;
	line-height: 1.28;
	word-break: break-all;
	overflow: hidden;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.course-teacher {
	width: 100%;
	margin-top: 4rpx;
	font-size: 17rpx;
	line-height: 1.26;
	opacity: 0.82;
	word-break: break-all;
	overflow: hidden;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 1;
}

.course-weeks {
	width: 100%;
	padding-top: 5rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.42);
	font-size: 16rpx;
	line-height: 1.25;
	text-align: center;
	opacity: 0.78;
	word-break: break-all;
	overflow: hidden;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
}

.is-inactive-room {
	opacity: 0.92;
}

.inactive-tag {
	align-self: center;
	height: 26rpx;
	padding: 0 7rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	background: rgba(148, 159, 174, 0.24);
	border: 1px dashed rgba(132, 144, 160, 0.48);
	display: inline-flex;
	align-items: center;
	justify-content: center;
	white-space: nowrap;
}

.inactive-tag-text {
	display: block;
	font-size: 15rpx;
	color: #5A6472;
	font-weight: 500;
	line-height: 1;
	white-space: nowrap;
}

/* 滑屏切周居中浮标 */
.swipe-week-toast {
	position: fixed;
	bottom: calc(60rpx + env(safe-area-inset-bottom));
	left: 50%;
	transform: translateX(-50%);
	z-index: 50;
	height: 54rpx;
	padding: 0 28rpx;
	box-sizing: border-box;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(138deg, rgba(64, 84, 108, 0.86) 0%, rgba(46, 62, 82, 0.86) 100%);
	-webkit-backdrop-filter: blur(16px);
	backdrop-filter: blur(16px);
	border: 1px solid rgba(46, 62, 82, 0.22);
	border-top-color: rgba(255, 255, 255, 0.34);
	box-shadow: 0 10rpx 28rpx rgba(48, 66, 90, 0.24);
	pointer-events: none;
}

.swipe-week-toast-text {
	display: block;
	font-size: 24rpx;
	line-height: 1;
	font-weight: 500;
	color: #F7FAFE;
	letter-spacing: 1rpx;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	.glass-header-shell {
		background: rgba(247, 250, 254, 0.94);
	}

	.course-card {
		background-color: rgba(248, 251, 255, 0.86);
	}
}
</style>
