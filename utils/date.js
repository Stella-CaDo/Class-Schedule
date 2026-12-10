const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const SHORT_WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

function pad2(n) {
	return n < 10 ? `0${n}` : `${n}`;
}

/**
 * 按本地时区解析 YYYY-MM-DD（避免 new Date('YYYY-MM-DD') 的 UTC 偏移问题）
 */
export function parseLocalDate(dateStr) {
	if (!dateStr || typeof dateStr !== 'string') {
		const now = new Date();
		return new Date(now.getFullYear(), now.getMonth(), now.getDate());
	}
	const parts = dateStr.split('-').map((n) => parseInt(n, 10));
	if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
		const now = new Date();
		return new Date(now.getFullYear(), now.getMonth(), now.getDate());
	}
	return new Date(parts[0], parts[1] - 1, parts[2]);
}

/**
 * 格式化 Date 为 YYYY-MM-DD
 */
export function formatDateISO(date) {
	return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * 将任意日期自动对齐到所在周的周一（YYYY-MM-DD）
 */
export function normalizeToMonday(dateStr) {
	const d = parseLocalDate(dateStr);
	const jsDay = d.getDay(); // 0=周日, 1=周一 ... 6=周六
	const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
	const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);
	return formatDateISO(monday);
}

/**
 * 纯本地推算今天所在周次
 * @param {string} semesterStartStr 开学第一周周一（YYYY-MM-DD）
 * @param {number} maxWeeks 最大周次
 * @param {Date} [now] 当前时间
 */
export function calculateCurrentWeek(semesterStartStr, maxWeeks = 20, now = new Date()) {
	const startMonday = parseLocalDate(normalizeToMonday(semesterStartStr));
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	const diffDays = Math.round((today.getTime() - startMonday.getTime()) / DAY_MS);
	const rawWeek = Math.floor(diffDays / 7) + 1;

	if (rawWeek < 1) {
		return { currentWeek: 1, rawWeek, status: 'before' };
	}
	if (rawWeek > maxWeeks) {
		return { currentWeek: maxWeeks, rawWeek, status: 'after' };
	}
	return { currentWeek: rawWeek, rawWeek, status: 'in_term' };
}

/**
 * 生成指定周次的 7 天表头数据（含日期与今日高亮标记）
 * @param {string} semesterStartStr 开学第一周周一
 * @param {number} weekNumber 当前查看的周次（1 ~ maxWeeks）
 * @param {Date} [now]
 */
export function getWeekHeaderDays(semesterStartStr, weekNumber, now = new Date()) {
	const startMonday = parseLocalDate(normalizeToMonday(semesterStartStr));
	const todayIso = formatDateISO(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
	const offsetDays = (Math.max(1, Number(weekNumber) || 1) - 1) * 7;

	return SHORT_WEEKDAY_LABELS.map((shortLabel, index) => {
		const cellDate = new Date(
			startMonday.getFullYear(),
			startMonday.getMonth(),
			startMonday.getDate() + offsetDays + index
		);
		const iso = formatDateISO(cellDate);
		return {
			day: index + 1,
			label: shortLabel,
			fullLabel: WEEKDAY_LABELS[index],
			month: cellDate.getMonth() + 1,
			dateNum: cellDate.getDate(),
			dateText: `${cellDate.getDate()}`,
			fullDate: iso,
			isToday: iso === todayIso
		};
	});
}

/**
 * 将节次范围格式化为完整时间文本（如 "第 1-2 节 · 08:00 - 09:40"）
 */
export function formatNodeTimeRange(startNode, step, timeSlots) {
	const start = Math.max(1, Number(startNode) || 1);
	const end = Math.min(timeSlots.length, start + Math.max(1, Number(step) || 1) - 1);
	const startSlot = timeSlots[start - 1];
	const endSlot = timeSlots[end - 1];
	const nodeLabel = start === end ? `第 ${start} 节` : `第 ${start}-${end} 节`;
	if (startSlot && endSlot) {
		return `${nodeLabel} · ${startSlot.start} - ${endSlot.end}`;
	}
	return nodeLabel;
}

export function getWeekdayLabel(day) {
	return WEEKDAY_LABELS[(Number(day) || 1) - 1] || '周一';
}

function parseClockMinutes(hhmm) {
	const parts = String(hhmm || '').split(':').map((n) => parseInt(n, 10));
	if (parts.length !== 2 || parts.some((n) => Number.isNaN(n))) return -1;
	return parts[0] * 60 + parts[1];
}

/**
 * 根据当前本地时间推算「正在上课」或「下一节」节次
 * @param {Array<{node:number, start:string, end:string}>} timeSlots
 * @param {Date} [now]
 * @returns {{ activeNode: number | null, nextNode: number | null, mode: 'in_class' | 'upcoming' | 'done', todayDay: number }}
 */
export function getCurrentTimeSlotStatus(timeSlots = [], now = new Date()) {
	const jsDay = now.getDay();
	const todayDay = jsDay === 0 ? 7 : jsDay;
	const nowMin = now.getHours() * 60 + now.getMinutes();

	for (let i = 0; i < timeSlots.length; i++) {
		const slot = timeSlots[i];
		const s = parseClockMinutes(slot.start);
		const e = parseClockMinutes(slot.end);
		if (s < 0 || e < 0) continue;
		if (nowMin >= s && nowMin <= e) {
			return {
				activeNode: slot.node,
				nextNode: i + 1 < timeSlots.length ? timeSlots[i + 1].node : null,
				mode: 'in_class',
				todayDay
			};
		}
		if (nowMin < s) {
			return {
				activeNode: null,
				nextNode: slot.node,
				mode: 'upcoming',
				todayDay
			};
		}
	}

	return {
		activeNode: null,
		nextNode: null,
		mode: 'done',
		todayDay
	};
}
