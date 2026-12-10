import { SCHOOL_CONFIG, TIME_SLOTS } from '../config/school.js';
import {
	DEFAULT_APPEARANCE,
	getBackgroundPreset
} from '../config/appearance.js';
import {
	convertSmallPeriodSpanToBig,
	looksLikeSmallPeriodSchedule
} from './schedule.js';

const SLOT_SYSTEM_VERSION = '5-big';

const KEYS = {
	SCHEDULE: 'sujian_schedule_v1',
	SEMESTER_START: 'sujian_semester_start_v1',
	IMPORT_GUIDE_DISMISSED: 'sujian_import_guide_dismissed_v1',
	APPEARANCE: 'sujian_appearance_v1'
};

/**
 * 读取本地已保存的课表数据
 * @returns {{ courses: Array, meta: Object } | null}
 */
export function loadSchedule() {
	try {
		const raw = uni.getStorageSync(KEYS.SCHEDULE);
		if (!raw) return null;
		const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
		if (!parsed || !Array.isArray(parsed.courses) || parsed.courses.length === 0) {
			return null;
		}
		// 兼容旧版 11 小节本地缓存，自动平滑迁移至统一 5 大节
		const currentMaxNodes = TIME_SLOTS.length || 5;
		if (
			(!parsed.meta || parsed.meta.slotSystem !== SLOT_SYSTEM_VERSION) &&
			looksLikeSmallPeriodSchedule(parsed.courses)
		) {
			const migratedCourses = parsed.courses.map((course) => ({
				...course,
				...convertSmallPeriodSpanToBig(course.startNode, course.step, currentMaxNodes)
			}));
			const migrated = {
				courses: migratedCourses,
				meta: {
					...(parsed.meta || {}),
					slotSystem: SLOT_SYSTEM_VERSION
				}
			};
			uni.setStorageSync(KEYS.SCHEDULE, JSON.stringify(migrated));
			return migrated;
		}
		return parsed;
	} catch (err) {
		console.error('[storage] 读取本地课表失败:', err);
		return null;
	}
}

/**
 * 是否已有本地课表
 */
export function hasLocalSchedule() {
	const data = loadSchedule();
	return Boolean(data && Array.isArray(data.courses) && data.courses.length > 0);
}

/**
 * 覆盖保存本地课表
 * @param {Array} courses 标准课程数组
 * @param {Object} meta 学年、学期、来源等元信息
 */
export function saveSchedule(courses, meta = {}) {
	const payload = {
		courses: Array.isArray(courses) ? courses : [],
		meta: {
			academicYear: meta.academicYear || SCHOOL_CONFIG.defaultAcademicYear,
			semester: meta.semester || SCHOOL_CONFIG.defaultSemester,
			source: meta.source || 'school',
			slotSystem: SLOT_SYSTEM_VERSION,
			importedAt: Date.now()
		}
	};
	uni.setStorageSync(KEYS.SCHEDULE, JSON.stringify(payload));
	return payload;
}

/**
 * 清空本地课表（预留）
 */
export function clearSchedule() {
	try {
		uni.removeStorageSync(KEYS.SCHEDULE);
	} catch (err) {
		console.error('[storage] 清空课表失败:', err);
	}
}

/**
 * 获取开学第一周周一日期（YYYY-MM-DD）
 */
export function loadSemesterStartDate() {
	try {
		const val = uni.getStorageSync(KEYS.SEMESTER_START);
		if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
			return val;
		}
	} catch (err) {
		console.error('[storage] 读取开学日期失败:', err);
	}
	return SCHOOL_CONFIG.defaultSemesterStart;
}

/**
 * 保存开学第一周周一日期（YYYY-MM-DD）
 */
export function saveSemesterStartDate(dateStr) {
	uni.setStorageSync(KEYS.SEMESTER_START, dateStr);
}

/**
 * 导入页新手提示条是否已被用户收起
 */
export function isImportGuideDismissed() {
	try {
		return Boolean(uni.getStorageSync(KEYS.IMPORT_GUIDE_DISMISSED));
	} catch (err) {
		return false;
	}
}

/**
 * 记录导入页提示条收起状态
 */
export function setImportGuideDismissed(dismissed) {
	try {
		uni.setStorageSync(KEYS.IMPORT_GUIDE_DISMISSED, Boolean(dismissed));
	} catch (err) {
		console.error('[storage] 保存引导状态失败:', err);
	}
}

/**
 * 读取背景外观与极简模式偏好（烟霞丁香/竹影清雾预设、自定义壁纸及模糊/透明模式、极简模式状态）
 */
export function loadAppearance() {
	try {
		const raw = uni.getStorageSync(KEYS.APPEARANCE);
		if (!raw) return { ...DEFAULT_APPEARANCE };
		const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
		const safePreset = getBackgroundPreset(parsed && parsed.presetId).id;
		const safeWallpaperStyle =
			parsed && parsed.wallpaperStyle === 'clear' ? 'clear' : 'blur';
		return {
			presetId: safePreset,
			wallpaperUrl:
				parsed && typeof parsed.wallpaperUrl === 'string'
					? parsed.wallpaperUrl
					: '',
			wallpaperStyle: safeWallpaperStyle,
			minimalMode: Boolean(parsed && parsed.minimalMode)
		};
	} catch (err) {
		console.error('[storage] 读取外观配置失败:', err);
		return { ...DEFAULT_APPEARANCE };
	}
}

/**
 * 保存背景外观与极简模式偏好
 */
export function saveAppearance(nextConfig = {}) {
	const safePreset = getBackgroundPreset(nextConfig && nextConfig.presetId).id;
	const safeWallpaperStyle =
		nextConfig && nextConfig.wallpaperStyle === 'clear' ? 'clear' : 'blur';
	const merged = {
		presetId: safePreset,
		wallpaperUrl:
			nextConfig && typeof nextConfig.wallpaperUrl === 'string'
				? nextConfig.wallpaperUrl
				: '',
		wallpaperStyle: safeWallpaperStyle,
		minimalMode: Boolean(nextConfig && nextConfig.minimalMode)
	};
	try {
		uni.setStorageSync(KEYS.APPEARANCE, JSON.stringify(merged));
	} catch (err) {
		console.error('[storage] 保存外观配置失败:', err);
	}
	return merged;
}
