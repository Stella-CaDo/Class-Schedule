import { parseWeeksExpression } from './schedule.js';

/**
 * 演示课表数据（统一 5 大节制，用于在填入真实学校教务规则前完整验证全部 UI 与交互）
 * 节次对照：
 * 1: 08:20-10:00 · 2: 10:20-12:00 · 3: 14:20-16:00 · 4: 16:00-18:00 · 5: 19:00-20:40
 *
 * 默认开学第一周周一为 2026-09-07，第 14 周（12/7 ~ 12/13）包含：
 * - 同名课程固定同色（高等数学、数据结构、大学英语）
 * - 跨 2 大节长实验课（周三 3-4 节 计算机网络实验 14:20-18:00）
 * - 同格课程冲突 +1 角标（周四 第 1 节 操作系统 + 人工智能导论）
 * - 非本周课程薄毛玻璃 [非本周] 样式（周五 第 5 节 中国近现代史 1-12 周；周二 第 4 节 线性代数 1-13 周）
 */
export function getDemoCourses() {
	const raw = [
		{
			id: 'demo_math_1',
			name: '高等数学',
			classroom: '教A-203',
			teacher: '林致远',
			day: 1,
			startNode: 1,
			step: 1,
			weeksText: '1-16周',
			credits: '5.0',
			colorIndex: 0
		},
		{
			id: 'demo_eng_1',
			name: '大学英语',
			classroom: '外语楼305',
			teacher: '陈清韵',
			day: 1,
			startNode: 3,
			step: 1,
			weeksText: '1-16周',
			credits: '3.0',
			colorIndex: 1
		},
		{
			id: 'demo_ds_1',
			name: '数据结构',
			classroom: '计科楼401',
			teacher: '周明轩',
			day: 2,
			startNode: 2,
			step: 1,
			weeksText: '1-16周',
			credits: '4.0',
			colorIndex: 2
		},
		{
			id: 'demo_la_1',
			name: '线性代数',
			classroom: '教B-102',
			teacher: '沈知行',
			day: 2,
			startNode: 4,
			step: 1,
			weeksText: '1-13周',
			credits: '3.0',
			colorIndex: 6
		},
		{
			id: 'demo_math_2',
			name: '高等数学',
			classroom: '教A-203',
			teacher: '林致远',
			day: 3,
			startNode: 1,
			step: 1,
			weeksText: '1-16周',
			credits: '5.0',
			colorIndex: 0
		},
		{
			id: 'demo_net_lab',
			name: '计算机网络实验',
			classroom: '实验楼502',
			teacher: '顾文博',
			day: 3,
			startNode: 3,
			step: 2,
			weeksText: '4-16周(双)',
			credits: '1.5',
			colorIndex: 4
		},
		{
			id: 'demo_os_1',
			name: '操作系统',
			classroom: '计科楼204',
			teacher: '许嘉言',
			day: 4,
			startNode: 1,
			step: 1,
			weeksText: '1-16周',
			credits: '4.0',
			colorIndex: 3
		},
		{
			id: 'demo_ai_conflict',
			name: '人工智能导论',
			classroom: '信工楼308',
			teacher: '陆景深',
			day: 4,
			startNode: 1,
			step: 1,
			weeksText: '10-16周(双)',
			credits: '2.0',
			colorIndex: 5
		},
		{
			id: 'demo_eng_2',
			name: '大学英语',
			classroom: '外语楼305',
			teacher: '陈清韵',
			day: 4,
			startNode: 3,
			step: 1,
			weeksText: '1-16周',
			credits: '3.0',
			colorIndex: 1
		},
		{
			id: 'demo_ds_2',
			name: '数据结构',
			classroom: '计科楼401',
			teacher: '周明轩',
			day: 5,
			startNode: 2,
			step: 1,
			weeksText: '1-16周',
			credits: '4.0',
			colorIndex: 2
		},
		{
			id: 'demo_history_inactive',
			name: '中国近现代史',
			classroom: '教C-108',
			teacher: '宋怀民',
			day: 5,
			startNode: 5,
			step: 1,
			weeksText: '1-12周',
			credits: '2.0',
			colorIndex: 7
		}
	];

	return raw.map((item) => ({
		...item,
		weeks: parseWeeksExpression(item.weeksText, 20)
	}));
}
