import { getCoursePalette, INACTIVE_GLASS_PALETTE } from '../config/palette.js';

/**
 * 解析中文教务系统常见周次字符串为展开后的周次数组
 * 支持格式示例：
 * - "1-16周"
 * - "1-15周(单)" / "1-15单周"
 * - "2-16周(双)" / "2-16双周"
 * - "1-4,6-10周"
 * - "第3,5,7周"
 * @param {string|number[]} rawWeeks
 * @param {number} maxWeeks
 * @returns {number[]}
 */
export function parseWeeksExpression(rawWeeks, maxWeeks = 20) {
	if (Array.isArray(rawWeeks)) {
		return Array.from(
			new Set(
				rawWeeks
					.map((n) => parseInt(n, 10))
					.filter((n) => !Number.isNaN(n) && n >= 1 && n <= maxWeeks)
			)
		).sort((a, b) => a - b);
	}

	const text = String(rawWeeks || '').trim();
	if (!text) return [];

	const result = new Set();
	const segments = text
		.replace(/第/g, '')
		.replace(/[；;、]/g, ',')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

	for (const seg of segments) {
		const isOdd = /单/.test(seg);
		const isEven = /双/.test(seg);
		const rangeMatch = seg.match(/(\d+)\s*[-~至到]\s*(\d+)/);
		if (rangeMatch) {
			const start = Math.max(1, parseInt(rangeMatch[1], 10));
			const end = Math.min(maxWeeks, parseInt(rangeMatch[2], 10));
			for (let w = start; w <= end; w++) {
				if (isOdd && w % 2 === 0) continue;
				if (isEven && w % 2 !== 0) continue;
				result.add(w);
			}
			continue;
		}
		const singleMatch = seg.match(/(\d+)/);
		if (singleMatch) {
			const w = parseInt(singleMatch[1], 10);
			if (w >= 1 && w <= maxWeeks) {
				result.add(w);
			}
		}
	}

	return Array.from(result).sort((a, b) => a - b);
}

/**
 * 将周次数组整理为可读文本（例如 [1,2,3,4] -> "1-4周"）
 */
export function formatWeeksSummary(weeks = []) {
	if (!Array.isArray(weeks) || weeks.length === 0) return '未标明周次';
	const sorted = Array.from(new Set(weeks)).sort((a, b) => a - b);

	// 检测是否为纯连续单周或纯连续双周
	if (sorted.length >= 2) {
		const allOdd = sorted.every((w) => w % 2 === 1);
		const allEven = sorted.every((w) => w % 2 === 0);
		if (allOdd || allEven) {
			let step2Contiguous = true;
			for (let i = 1; i < sorted.length; i++) {
				if (sorted[i] - sorted[i - 1] !== 2) {
					step2Contiguous = false;
					break;
				}
			}
			if (step2Contiguous) {
				return `${sorted[0]}-${sorted[sorted.length - 1]}周(${allOdd ? '单' : '双'})`;
			}
		}
	}

	const ranges = [];
	let start = sorted[0];
	let prev = sorted[0];
	for (let i = 1; i < sorted.length; i++) {
		if (sorted[i] === prev + 1) {
			prev = sorted[i];
		} else {
			ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
			start = sorted[i];
			prev = sorted[i];
		}
	}
	ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
	return `${ranges.join(',')}周`;
}

/**
 * 将教务系统传统 1~11 小节区间（如 1-2、3-4、5-7、9-10）映射为统一 5 大节区间
 */
export function convertSmallPeriodSpanToBig(startSmall, stepSmall = 2, maxBigNodes = 5) {
	const s = Math.max(1, parseInt(startSmall, 10) || 1);
	const span = Math.max(1, parseInt(stepSmall, 10) || 2);
	const e = s + span - 1;
	const startBig = Math.min(maxBigNodes, Math.ceil(s / 2));
	const endBig = Math.min(maxBigNodes, Math.ceil(e / 2));
	return {
		startNode: startBig,
		step: Math.max(1, endBig - startBig + 1)
	};
}

/**
 * 判断课程列表是否仍为传统 1~11 小节编号体系
 */
export function looksLikeSmallPeriodSchedule(courses = []) {
	if (!Array.isArray(courses) || courses.length === 0) return false;
	return courses.some((item) => {
		const s = parseInt(item && (item.startNode ?? item.ksj), 10);
		const step = parseInt(item && (item.step ?? item.cxjs), 10) || 1;
		return !Number.isNaN(s) && (s > 5 || s + step - 1 > 5);
	});
}

/**
 * 清洗并标准化单条课程数据，确保不会因异常节次破坏 CSS Grid
 */
export function normalizeCourse(raw, index = 0, maxWeeks = 20, maxNodes = 5) {
	const name = String(raw.name || raw.kcmc || '').trim();
	const day = parseInt(raw.day ?? raw.xqj, 10);
	const startNode = parseInt(raw.startNode ?? raw.ksj, 10);
	const rawStep = parseInt(raw.step ?? raw.cxjs, 10);

	if (!name || Number.isNaN(day) || day < 1 || day > 7) return null;
	if (Number.isNaN(startNode) || startNode < 1 || startNode > maxNodes) return null;

	const safeStep = Math.min(
		Math.max(1, Number.isNaN(rawStep) ? 1 : rawStep),
		maxNodes - startNode + 1
	);

	const weeks = parseWeeksExpression(raw.weeks ?? raw.weeksText ?? raw.zcd, maxWeeks);
	const classroom = String(raw.classroom ?? raw.cdmc ?? '')
		.trim()
		.replace(/^@+/, '');
	const teacher = String(raw.teacher ?? raw.xm ?? '待定').trim() || '待定';
	const credits = raw.credits !== undefined && raw.credits !== null && raw.credits !== ''
		? String(raw.credits).trim()
		: '';
	const weeksText = String(raw.weeksText || '').trim() || formatWeeksSummary(weeks);

	return {
		id: String(raw.id || `course_${day}_${startNode}_${index}`),
		name,
		classroom,
		teacher,
		day,
		startNode,
		step: safeStep,
		weeks: weeks.length > 0 ? weeks : Array.from({ length: maxWeeks }, (_, i) => i + 1),
		weeksText,
		credits,
		colorIndex: typeof raw.colorIndex === 'number' ? raw.colorIndex : undefined
	};
}

/**
 * 批量标准化课程列表并去重
 */
export function normalizeCourseList(rawList = [], maxWeeks = 20, maxNodes = 5) {
	if (!Array.isArray(rawList)) return [];
	const seen = new Set();
	const output = [];

	rawList.forEach((item, idx) => {
		const course = normalizeCourse(item, idx, maxWeeks, maxNodes);
		if (!course) return;
		const dedupKey = [
			course.name,
			course.day,
			course.startNode,
			course.step,
			course.classroom,
			course.weeks.join('.')
		].join('|');
		if (seen.has(dedupKey)) return;
		seen.add(dedupKey);
		output.push(course);
	});

	return output;
}

/**
 * 判断同一天的两门课程是否在节次上重叠
 */
function isOverlapping(a, b) {
	return a.startNode < b.startNode + b.step && b.startNode < a.startNode + a.step;
}

/**
 * 根据当前周次构建 CSS Grid 课程卡片列表：
 * 1. 本周上课 -> 四层流光磨砂玻璃低饱和柔色卡片
 * 2. 非本周课程 -> 冷雾薄毛玻璃卡片并带 [非本周] 标记
 * 3. 同时间格重叠冲突 -> 合并为同一组，优先展示本周课程，角落标 +N，点击弹窗列出全部课程
 *
 * @param {Array} courses 标准课程数组
 * @param {number} currentWeek 当前选中周次
 * @returns {Array} Grid 渲染项列表
 */
export function buildWeekGridCards(courses = [], currentWeek = 1) {
	const week = Number(currentWeek) || 1;
	const byDay = new Map();

	for (let d = 1; d <= 7; d++) {
		byDay.set(d, []);
	}

	courses.forEach((course) => {
		const list = byDay.get(course.day);
		if (!list) return;
		const isCurrentWeek = Array.isArray(course.weeks) && course.weeks.includes(week);
		list.push({
			...course,
			isCurrentWeek,
			palette: getCoursePalette(course.name, course.colorIndex)
		});
	});

	const cards = [];

	for (let day = 1; day <= 7; day++) {
		const dayCourses = byDay.get(day);
		if (!dayCourses || dayCourses.length === 0) continue;

		// 按起始节次升序、跨度降序排列，便于聚类重叠区间
		dayCourses.sort((a, b) => a.startNode - b.startNode || b.step - a.step);

		// 划分同一天内的时间重叠簇
		const clusters = [];
		for (const item of dayCourses) {
			const matchedCluster = clusters.find((cluster) =>
				cluster.some((existing) => isOverlapping(existing, item))
			);
			if (matchedCluster) {
				matchedCluster.push(item);
			} else {
				clusters.push([item]);
			}
		}

		// 每个重叠簇生成 1 张主卡片 + 完整冲突列表
		clusters.forEach((cluster, clusterIdx) => {
			cluster.sort((a, b) => {
				if (a.isCurrentWeek !== b.isCurrentWeek) {
					return a.isCurrentWeek ? -1 : 1; // 本周课程始终优先置顶
				}
				if (a.startNode !== b.startNode) return a.startNode - b.startNode;
				if (b.step !== a.step) return b.step - a.step;
				return a.name.localeCompare(b.name, 'zh-CN');
			});

			const primary = cluster[0];
			const isActive = primary.isCurrentWeek;
			const visualPalette = isActive ? primary.palette : INACTIVE_GLASS_PALETTE;

			cards.push({
				cardId: `card_${day}_${primary.startNode}_${clusterIdx}`,
				day,
				startNode: primary.startNode,
				step: primary.step,
				primary,
				isActive,
				palette: visualPalette,
				conflictCount: cluster.length - 1,
				courses: cluster
			});
		});
	}

	return cards;
}
