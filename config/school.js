/**
 * 内江师范学院（NJTC）教务系统配置
 * ---------------------------------------------------------
 * 教务类型：新正方教务系统（统一经由统一门户入口访问）
 * 统一入口：https://tpass.njtc.edu.cn/app.php/portal_v4
 */

export const SCHOOL_CONFIG = {
	// 学校 / 教务系统显示名称
	schoolName: '内江师范学院教务系统',

	// 统一校外 WebVPN / 门户入口（校内外均可直接访问，登录后进入教务系统即可导入）
	loginUrl: 'https://tpass.njtc.edu.cn/app.php/portal_v4',

	// 新正方个人课表同源 JSON 接口路径（自动拼接 WebVPN 代理前缀）
	scheduleApiPath: '/kbcx/xskbcx_cxXsgrkb.html?gnmkdm=N2151',

	// 备用接口路径（兼容部分新正方版本的学生课表接口）
	fallbackApiPath: '/kbcx/xskbcx_cxXsKb.html?gnmkdm=N2151',

	// 演示开关：true 时导入页保留「导入演示课表」入口，正式打包自用时可改为 false
	enableDemoImport: false,

	// 默认一学期总周数
	maxWeeks: 20,

	// 默认开学第一周周一（YYYY-MM-DD），用户可在首页顶栏周次面板随时修改
	defaultSemesterStart: '2026-08-31',

	// 导入页底部学年 / 学期微调选项
	academicYearOptions: [
		'2024-2025',
		'2025-2026',
		'2026-2027',
		'2027-2028'
	],
	defaultAcademicYear: '2026-2027',

	semesterOptions: [
		{ label: '第 1 学期', value: '1' },
		{ label: '第 2 学期', value: '2' },
		{ label: '第 3 学期', value: '3' }
	],
	defaultSemester: '1'
};

/**
 * 统一 5 大节作息时间表
 * 如与学校最新作息铃声有细微差异，直接修改下方 start / end 即可。
 */
export const TIME_SLOTS = [
	{ node: 1, start: '08:20', end: '10:00' },
	{ node: 2, start: '10:20', end: '12:00' },
	{ node: 3, start: '14:20', end: '16:00' },
	{ node: 4, start: '16:00', end: '18:00' },
	{ node: 5, start: '19:00', end: '20:40' }
];
