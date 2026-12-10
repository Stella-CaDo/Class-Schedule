<template>
	<view class="import-page glass-canvas-bg">
		<!-- 默认多色柔和渐变高斯模糊背景 -->
		<view class="ambient-blur-backdrop" aria-hidden="true">
			<view class="ambient-mesh-layer">
				<view class="ambient-blob blob-glacier"></view>
				<view class="ambient-blob blob-lilac"></view>
				<view class="ambient-blob blob-mint"></view>
				<view class="ambient-blob blob-rose"></view>
			</view>
			<view class="ambient-frost-veil"></view>
		</view>

		<!-- 顶部毛玻璃导航壳层 -->
		<view id="importTopChrome" class="glass-top-chrome">
			<!-- 系统状态栏占位 -->
			<view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

			<!-- 顶部轻量毛玻璃导航栏 -->
			<view class="nav-bar">
				<view class="nav-left" @tap="handleBack">
					<view class="nav-circle-btn">
						<GlassIcon name="chevron-left" :size="30" color="#24303E" />
					</view>
					<text class="nav-title">导入教务课表</text>
				</view>

				<view class="nav-right">
					<view class="nav-circle-btn" @tap="reloadWebview">
						<GlassIcon name="refresh" :size="26" color="#35485E" />
					</view>
					<view
						class="nav-circle-btn"
						:class="{ 'is-active': showGuideBanner }"
						@tap="toggleGuideBanner"
					>
						<GlassIcon
							name="help"
							:size="26"
							:color="showGuideBanner ? '#244568' : '#35485E'"
						/>
					</view>
				</view>
			</view>

			<!-- 首次进入显示的可收起 3 步操作提示条（收起后可点右上角 ? 随时查看） -->
			<view v-if="showGuideBanner" class="guide-banner">
				<view class="guide-steps">
					<text class="guide-step">1. 登录教务</text>
					<GlassIcon name="arrow-right" :size="20" color="#7C8EA4" />
					<text class="guide-step">2. 打开课表页</text>
					<GlassIcon name="arrow-right" :size="20" color="#7C8EA4" />
					<text class="guide-step">3. 点底部导入</text>
				</view>
				<view class="guide-close" @tap="dismissGuideBanner">
					<text class="guide-close-text">收起</text>
				</view>
			</view>
		</view>

		<!-- 上方区域：教务系统 WebView 容器（约占屏幕 80%+ 高度） -->
		<view id="webviewHost" class="webview-host">
			<!-- #ifdef APP-PLUS -->
			<view class="webview-loading-hint">
				<text class="hint-title">
					{{ webviewError ? '教务页面暂时无法打开' : `正在加载 ${schoolName}` }}
				</text>
				<text class="hint-url">{{ loginUrl }}</text>
				<text v-if="webviewError" class="hint-sub">
					页面加载失败，请检查网络连接后点击重新加载
				</text>
				<view class="hint-actions">
					<view class="hint-pill" @tap="reloadWebview">
						<text class="hint-pill-text">重新加载</text>
					</view>
				</view>
			</view>
			<!-- #endif -->

			<!-- #ifndef APP-PLUS -->
			<view class="h5-fallback">
				<view class="h5-fallback-card">
					<text class="h5-tag">App 原生能力占位预览</text>
					<text class="h5-title">{{ schoolName }} 内置浏览器</text>
					<text class="h5-desc">
						真实教务登录抓取依赖 Android 端 HTML5+ 的 plus.webview 与同源 evalJS 注入能力。当前处于浏览器预览环境，请用 HBuilderX 真机运行或云打包 APK 体验完整网页登录。
					</text>
					<view class="h5-url-box">
						<text class="h5-url-label">统一 WebVPN 入口</text>
						<text class="h5-url-value">{{ loginUrl }}</text>
					</view>
					<text v-if="enableDemoImport" class="h5-tip">
						你现在可以直接点击下方「导入演示课表」，立即体验首页课表、单双周与冲突弹窗效果。
					</text>
				</view>
			</view>
			<!-- #endif -->
		</view>

		<!-- 底部固定栏：学年 / 学期微调 + 一键导入主按钮 -->
		<view id="importBottomBar" class="bottom-bar">
			<view class="selector-row">
				<view class="pickers-group">
					<picker
						mode="selector"
						:range="academicYearOptions"
						:value="academicYearIndex"
						@change="onYearChange"
					>
						<view class="mini-picker">
							<text class="mini-picker-text">{{ selectedAcademicYear }} 学年</text>
							<GlassIcon name="chevron-down" :size="20" color="#5D6E82" />
						</view>
					</picker>

					<picker
						mode="selector"
						:range="semesterLabels"
						:value="semesterIndex"
						@change="onSemesterChange"
					>
						<view class="mini-picker">
							<text class="mini-picker-text">{{ selectedSemesterLabel }}</text>
							<GlassIcon name="chevron-down" :size="20" color="#5D6E82" />
						</view>
					</picker>
				</view>

				<view v-if="enableDemoImport" class="demo-pill" @tap="handleDemoImport">
					<text class="demo-pill-text">演示课表</text>
				</view>
			</view>

			<view
				class="import-primary-btn"
				:class="{ 'is-loading': isImporting }"
				@tap="handleStartImport"
			>
				<text class="import-primary-text">
					{{ isImporting ? '正在解析课表...' : '我已登录，立即导入' }}
				</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, nextTick, getCurrentInstance } from 'vue';
import { onLoad, onReady, onUnload, onBackPress } from '@dcloudio/uni-app';
import { SCHOOL_CONFIG } from '@/config/school.js';
import {
	hasLocalSchedule,
	saveSchedule,
	isImportGuideDismissed,
	setImportGuideDismissed
} from '@/utils/storage.js';
import { getDemoCourses } from '@/utils/mockData.js';
import {
	buildExtractorScript,
	parseAdapterPayload
} from '@/adapters/schoolAdapter.js';
import GlassIcon from '@/components/GlassIcon.vue';

const instance = getCurrentInstance();

const statusBarHeight = ref(24);
const windowHeightPx = ref(720);
const showGuideBanner = ref(!isImportGuideDismissed());
const isImporting = ref(false);
const webviewError = ref(false);

const schoolName = SCHOOL_CONFIG.schoolName;
const loginUrl = SCHOOL_CONFIG.loginUrl;
const enableDemoImport = Boolean(SCHOOL_CONFIG.enableDemoImport);

const academicYearOptions = SCHOOL_CONFIG.academicYearOptions;
const semesterOptions = SCHOOL_CONFIG.semesterOptions;
const semesterLabels = computed(() => semesterOptions.map((s) => s.label));

const academicYearIndex = ref(
	Math.max(0, academicYearOptions.indexOf(SCHOOL_CONFIG.defaultAcademicYear))
);
const semesterIndex = ref(
	Math.max(
		0,
		semesterOptions.findIndex((s) => s.value === SCHOOL_CONFIG.defaultSemester)
	)
);

const selectedAcademicYear = computed(
	() => academicYearOptions[academicYearIndex.value] || SCHOOL_CONFIG.defaultAcademicYear
);
const selectedSemesterObj = computed(
	() => semesterOptions[semesterIndex.value] || semesterOptions[0]
);
const selectedSemesterLabel = computed(() => selectedSemesterObj.value.label);

// #ifdef APP-PLUS
let schoolWebview = null;
let isInitializingWebview = false;
let isPageUnloaded = false;
let importTimeoutTimer = null;
let initDelayTimer = null;
let webviewCanBack = false;
const chunkBuffers = new Map();
// #endif

onLoad(() => {
	try {
		const sys = uni.getSystemInfoSync();
		statusBarHeight.value = sys.statusBarHeight || 0;
		windowHeightPx.value = sys.windowHeight || sys.screenHeight || 720;
	} catch (e) {
		statusBarHeight.value = 0;
	}
});

onReady(() => {
	// #ifdef APP-PLUS
	isPageUnloaded = false;
	// 稍候首帧布局稳定后再挂载原生 WebView，防止高度测量为 0
	initDelayTimer = setTimeout(() => {
		initSchoolWebview();
	}, 120);
	// #endif
});

onUnload(() => {
	// #ifdef APP-PLUS
	cleanupSchoolWebview();
	// #endif
});

onBackPress((options) => {
	// 仅拦截系统物理返回键，不阻断代码调用 uni.navigateBack() 回到课表页
	if (options && options.from === 'navigateBack') {
		return false;
	}
	// #ifdef APP-PLUS
	if (schoolWebview && webviewCanBack) {
		schoolWebview.back();
		return true;
	}
	// #endif
	return false;
});

function navigateToScheduleHome() {
	// #ifdef APP-PLUS
	cleanupSchoolWebview();
	// #endif
	const pages = getCurrentPages();
	if (pages.length > 1) {
		uni.navigateBack({
			delta: 1,
			fail: () => {
				uni.reLaunch({ url: '/pages/index/index' });
			}
		});
	} else {
		uni.reLaunch({ url: '/pages/index/index' });
	}
}

function handleBack() {
	navigateToScheduleHome();
}

function onYearChange(e) {
	academicYearIndex.value = Number(e.detail.value) || 0;
}

function onSemesterChange(e) {
	semesterIndex.value = Number(e.detail.value) || 0;
}

function dismissGuideBanner() {
	showGuideBanner.value = false;
	setImportGuideDismissed(true);
	// #ifdef APP-PLUS
	nextTick(() => setTimeout(() => syncWebviewGeometry(), 60));
	// #endif
}

function toggleGuideBanner() {
	showGuideBanner.value = !showGuideBanner.value;
	setImportGuideDismissed(!showGuideBanner.value);
	// #ifdef APP-PLUS
	nextTick(() => setTimeout(() => syncWebviewGeometry(), 60));
	// #endif
}

function reloadWebview() {
	// #ifdef APP-PLUS
	const hadError = webviewError.value;
	webviewError.value = false;
	if (!schoolWebview) {
		initSchoolWebview();
		uni.showToast({ title: '正在重新打开教务页', icon: 'none' });
		return;
	}
	schoolWebview.show();
	let currentUrl = '';
	try {
		currentUrl = schoolWebview.getURL() || '';
	} catch (e) {}
	if (!hadError && /^https?:\/\//i.test(currentUrl)) {
		schoolWebview.reload(true);
	} else {
		schoolWebview.loadURL(loginUrl);
	}
	uni.showToast({ title: '正在刷新页面', icon: 'none' });
	// #endif
	// #ifndef APP-PLUS
	uni.showToast({ title: '真机端可刷新教务页面', icon: 'none' });
	// #endif
}

/**
 * 保存课表前的覆盖二次确认（原生 WebView 存在时先隐藏防止遮挡弹窗）
 */
function confirmAndSaveCourses(courses, source = 'school') {
	const doSave = () => {
		saveSchedule(courses, {
			academicYear: selectedAcademicYear.value,
			semester: selectedSemesterObj.value.value,
			source
		});
		navigateToScheduleHome();
		setTimeout(() => {
			uni.showToast({
				title: `导入成功（共 ${courses.length} 门）`,
				icon: 'success',
				duration: 1500
			});
		}, 120);
	};

	if (!hasLocalSchedule()) {
		doSave();
		return;
	}

	// #ifdef APP-PLUS
	if (schoolWebview) schoolWebview.hide();
	// #endif

	uni.showModal({
		title: '覆盖当前课表？',
		content: `本地已有保存的课表，确认用本次导入的 ${courses.length} 门课程替换吗？`,
		confirmText: '确认覆盖',
		cancelText: '取消',
		confirmColor: '#3E5066',
		success: (res) => {
			if (res.confirm) {
				doSave();
			} else {
				// #ifdef APP-PLUS
				if (schoolWebview) schoolWebview.show();
				// #endif
			}
		}
	});
}

/**
 * 演示课表一键导入
 */
function handleDemoImport() {
	const demoCourses = getDemoCourses();
	confirmAndSaveCourses(demoCourses, 'demo');
}

/**
 * 点击「我已登录，立即导入」主入口
 */
function handleStartImport() {
	if (isImporting.value) return;

	// #ifndef APP-PLUS
	uni.showModal({
		title: '请在手机端运行',
		content: enableDemoImport
			? '当前为浏览器预览环境，无法调用 plus.webview 抓取教务网页。是否先导入「演示课表」预览首页效果？'
			: '教务系统内置浏览器抓取仅支持 Android App 端运行，请通过 HBuilderX 真机调试或云打包 APK 使用。',
		confirmText: enableDemoImport ? '导入演示课表' : '知道了',
		showCancel: enableDemoImport,
		confirmColor: '#3E5066',
		success: (res) => {
			if (res.confirm && enableDemoImport) {
				handleDemoImport();
			}
		}
	});
	return;
	// #endif

	// #ifdef APP-PLUS
	if (!schoolWebview) {
		initSchoolWebview();
		uni.showToast({ title: '正在初始化教务页，请稍候重试', icon: 'none' });
		return;
	}

	isImporting.value = true;
	chunkBuffers.clear();
	clearImportTimeout();

	importTimeoutTimer = setTimeout(() => {
		if (!isImporting.value) return;
		isImporting.value = false;
		if (schoolWebview) schoolWebview.hide();
		uni.showModal({
			title: '解析超时',
			content: '教务页面长时间未返回数据，请确认已成功登录并打开「个人课表」页面后再试。',
			showCancel: false,
			confirmColor: '#3E5066',
			complete: () => {
				if (schoolWebview) schoolWebview.show();
			}
		});
	}, 12000);

	const script = buildExtractorScript({
		academicYear: selectedAcademicYear.value,
		semester: selectedSemesterObj.value.value,
		apiPath: SCHOOL_CONFIG.scheduleApiPath,
		fallbackApiPath: SCHOOL_CONFIG.fallbackApiPath
	});

	try {
		schoolWebview.evalJS(script);
	} catch (err) {
		clearImportTimeout();
		isImporting.value = false;
		uni.showToast({ title: '脚本注入失败，请刷新重试', icon: 'none' });
	}
	// #endif
}

// #ifdef APP-PLUS
function clearImportTimeout() {
	if (importTimeoutTimer) {
		clearTimeout(importTimeoutTimer);
		importTimeoutTimer = null;
	}
}

/**
 * 计算原生 WebView 安全兜底尺寸（防止某些机型首帧 boundingClientRect 返回空）
 */
function buildFallbackWebviewRect() {
	const topChromeApprox = statusBarHeight.value + (showGuideBanner.value ? 82 : 48);
	const bottomBarApprox = 112;
	const height = Math.max(240, Math.round(windowHeightPx.value - topChromeApprox - bottomBarApprox));
	return {
		top: Math.round(topChromeApprox),
		height
	};
}

function measureWebviewHost(callback) {
	// 注意：uni-app Vue 3 App-Plus 必须使用 instance.proxy 或页面级无参 createSelectorQuery
	const proxy = instance && instance.proxy;
	const query = proxy ? uni.createSelectorQuery().in(proxy) : uni.createSelectorQuery();
	query
		.select('#webviewHost')
		.boundingClientRect((rect) => {
			if (rect && rect.height > 100) {
				callback({
					top: Math.round(rect.top),
					height: Math.round(rect.height)
				});
			} else {
				callback(buildFallbackWebviewRect());
			}
		})
		.exec();
}

function syncWebviewGeometry() {
	if (!schoolWebview) return;
	measureWebviewHost((rect) => {
		if (!schoolWebview) return;
		schoolWebview.setStyle({
			top: rect.top + 'px',
			height: rect.height + 'px'
		});
	});
}

function handleIncomingPayload(serializedPayload) {
	clearImportTimeout();
	isImporting.value = false;

	try {
		const { courses } = parseAdapterPayload(serializedPayload);
		confirmAndSaveCourses(courses, 'school');
	} catch (err) {
		if (schoolWebview) schoolWebview.hide();
		uni.showModal({
			title: '暂未识别到课表',
			content: (err && err.message) || '请确认已登录并进入「个人课表」页面后重试。',
			showCancel: false,
			confirmColor: '#3E5066',
			complete: () => {
				if (schoolWebview) schoolWebview.show();
			}
		});
	}
}

function resolveCurrentAppWebview() {
	try {
		const pages = getCurrentPages();
		const currentPage = pages[pages.length - 1];
		if (currentPage && typeof currentPage.$getAppWebview === 'function') {
			const wv = currentPage.$getAppWebview();
			if (wv) return wv;
		}
	} catch (e) {}
	try {
		if (typeof plus !== 'undefined' && plus.webview) {
			return plus.webview.currentWebview();
		}
	} catch (e2) {}
	return null;
}

function parseBridgeQuery(url) {
	const qIdx = url.indexOf('?');
	if (qIdx === -1) return {};
	const queryStr = url.slice(qIdx + 1);
	const params = {};
	queryStr.split('&').forEach((pair) => {
		if (!pair) return;
		const eqIdx = pair.indexOf('=');
		if (eqIdx === -1) {
			params[pair] = '';
		} else {
			params[pair.slice(0, eqIdx)] = pair.slice(eqIdx + 1);
		}
	});
	return params;
}

function handleBridgeUrl(url) {
	if (!url) return;
	const params = parseBridgeQuery(url);

	// 分片回传：sujianbridge://chunk?id=...&i=0&n=3&d=...
	if (url.indexOf('sujianbridge://chunk') === 0) {
		const tid = params.id || 'default';
		const idx = parseInt(params.i, 10);
		const total = parseInt(params.n, 10);
		const part = params.d || '';
		if (Number.isNaN(idx) || Number.isNaN(total) || total <= 0 || idx < 0 || idx >= total) {
			return;
		}
		let entry = chunkBuffers.get(tid);
		if (!entry || entry.total !== total) {
			entry = { total, parts: new Array(total), received: 0 };
			chunkBuffers.set(tid, entry);
		}
		if (entry.parts[idx] === undefined) {
			entry.received += 1;
		}
		entry.parts[idx] = part;
		if (entry.received >= entry.total) {
			const merged = entry.parts.join('');
			chunkBuffers.delete(tid);
			try {
				handleIncomingPayload(decodeURIComponent(merged));
			} catch (e) {
				handleIncomingPayload(JSON.stringify({ ok: false, message: '课表数据解码失败' }));
			}
		}
		return;
	}

	// 单次直传：sujianbridge://import?data=...
	if (params.data !== undefined) {
		try {
			handleIncomingPayload(decodeURIComponent(params.data));
		} catch (e) {
			handleIncomingPayload(JSON.stringify({ ok: false, message: '课表数据解码失败' }));
		}
	}
}

function initSchoolWebview() {
	if (typeof plus === 'undefined' || !plus.webview) return;

	if (schoolWebview) {
		syncWebviewGeometry();
		schoolWebview.show();
		schoolWebview.loadURL(loginUrl);
		return;
	}

	if (isInitializingWebview) return;

	// 清理可能残留的同名旧实例
	try {
		const stale = plus.webview.getWebviewById('sujian_school_wv');
		if (stale && stale !== schoolWebview) {
			stale.close('none');
		}
	} catch (e) {}

	const currentWebview = resolveCurrentAppWebview();
	if (!currentWebview) return;

	isInitializingWebview = true;

	measureWebviewHost((rect) => {
		isInitializingWebview = false;
		if (isPageUnloaded || schoolWebview) return;
		webviewError.value = false;

		schoolWebview = plus.webview.create(
			loginUrl,
			'sujian_school_wv',
			{
				top: rect.top + 'px',
				left: '0px',
				width: '100%',
				height: rect.height + 'px',
				scalable: true,
				bounce: 'none',
				hardwareAccelerated: true,
				progress: {
					color: '#6C94C0'
				}
			}
		);

		// 自定义协议拦截回传（App-Plus 逻辑层与外部教务 WebView 的稳定通信通道，支持自动分片）
		schoolWebview.overrideUrlLoading(
			{
				mode: 'reject',
				match: '^sujianbridge://.*'
			},
			(event) => {
				handleBridgeUrl((event && event.url) || '');
			}
		);

		schoolWebview.addEventListener('loaded', () => {
			if (!schoolWebview) return;
			webviewError.value = false;
			schoolWebview.canBack((res) => {
				webviewCanBack = Boolean(res && res.canBack);
			});
		});

		schoolWebview.addEventListener('error', () => {
			webviewError.value = true;
			uni.showToast({
				title: '页面加载失败，请点击右上角刷新重试',
				icon: 'none',
				duration: 2200
			});
		});

		currentWebview.append(schoolWebview);
		schoolWebview.show();
	});
}

function cleanupSchoolWebview() {
	isPageUnloaded = true;
	clearImportTimeout();
	chunkBuffers.clear();
	isInitializingWebview = false;
	if (initDelayTimer) {
		clearTimeout(initDelayTimer);
		initDelayTimer = null;
	}
	if (schoolWebview) {
		try {
			schoolWebview.close('none');
		} catch (e) {}
		schoolWebview = null;
	}
}
// #endif
</script>

<style lang="scss" scoped>
.import-page {
	width: 100%;
	height: 100vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.glass-top-chrome {
	flex-shrink: 0;
	position: relative;
	z-index: 10;
	background: linear-gradient(
		148deg,
		rgba(255, 255, 255, 0.76) 0%,
		rgba(243, 248, 254, 0.60) 100%
	);
	-webkit-backdrop-filter: blur(22px) saturate(145%);
	backdrop-filter: blur(22px) saturate(145%);
	border-bottom: 1px solid rgba(255, 255, 255, 0.80);
	box-shadow:
		inset 0 1px 0 rgba(255, 255, 255, 0.88),
		inset 0 -1px 0 rgba(148, 166, 190, 0.16),
		0 8rpx 22rpx rgba(108, 128, 154, 0.08);
}

.status-bar {
	width: 100%;
	flex-shrink: 0;
}

.nav-bar {
	flex-shrink: 0;
	height: 92rpx;
	padding: 0 24rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.nav-left {
	display: flex;
	align-items: center;
	gap: 14rpx;

	&:active {
		opacity: 0.72;
	}
}

.nav-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #202A36;
	line-height: 1;
}

.nav-right {
	display: flex;
	align-items: center;
	gap: 14rpx;
	flex-shrink: 0;
}

/* 统一尺寸与视觉重量的圆润毛玻璃图标圆钮（消除激活态膨胀/凸出观感） */
.nav-circle-btn {
	width: 58rpx;
	height: 58rpx;
	flex-shrink: 0;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.86) 0%,
		rgba(236, 244, 253, 0.58) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.86),
		2rpx 4rpx 10rpx rgba(108, 128, 154, 0.10);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.16s cubic-bezier(0.25, 1, 0.5, 1), background 0.18s ease;

	&:active {
		transform: scale(0.92);
	}

	&.is-active {
		background: linear-gradient(
			138deg,
			rgba(214, 230, 248, 0.92) 0%,
			rgba(194, 214, 238, 0.78) 100%
		);
		border-top-color: rgba(255, 255, 255, 0.90);
		border-left-color: rgba(255, 255, 255, 0.84);
		border-right-color: rgba(132, 162, 196, 0.36);
		border-bottom-color: rgba(132, 162, 196, 0.40);
		box-shadow:
			inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.78),
			2rpx 4rpx 10rpx rgba(96, 124, 158, 0.14);
	}
}

/* 可收起 3 步磨砂提示条 */
.guide-banner {
	flex-shrink: 0;
	padding: 14rpx 24rpx 16rpx;
	background: linear-gradient(
		138deg,
		rgba(228, 238, 250, 0.52) 0%,
		rgba(240, 245, 252, 0.42) 100%
	);
	border-top: 1px solid rgba(154, 172, 194, 0.14);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.guide-steps {
	flex: 1;
	min-width: 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6rpx;
}

.guide-step {
	font-size: 22rpx;
	color: #293646;
	font-weight: 500;
}

.guide-close {
	flex-shrink: 0;
	height: 50rpx;
	padding: 0 20rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.76);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	display: flex;
	align-items: center;
	justify-content: center;
}

.guide-close-text {
	font-size: 21rpx;
	color: #4D5E72;
	font-weight: 500;
	white-space: nowrap;
}

/* WebView 挂载区 */
.webview-host {
	position: relative;
	z-index: 2;
	flex: 1;
	min-height: 0;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.webview-loading-hint {
	padding: 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 14rpx;
}

.hint-title {
	font-size: 29rpx;
	font-weight: 600;
	color: #2B3A4B;
}

.hint-url {
	font-size: 22rpx;
	color: #77879A;
	word-break: break-all;
	text-align: center;
	max-width: 580rpx;
}

.hint-sub {
	font-size: 22rpx;
	color: #546A82;
	text-align: center;
	line-height: 1.5;
}

.hint-actions {
	margin-top: 12rpx;
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.hint-pill {
	height: 64rpx;
	padding: 0 26rpx;
	border-radius: 999rpx;
	background: rgba(255, 255, 255, 0.78);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	display: flex;
	align-items: center;
	justify-content: center;
}

.hint-pill-text {
	font-size: 23rpx;
	font-weight: 500;
	color: #2E3E50;
}

/* H5 浏览器预览占位 */
.h5-fallback {
	width: 100%;
	height: 100%;
	padding: 36rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.h5-fallback-card {
	position: relative;
	width: 100%;
	max-width: 600rpx;
	padding: 36rpx 32rpx;
	border-radius: 34rpx;
	background:
		radial-gradient(ellipse 68% 52% at 12% 10%, rgba(255, 255, 255, 0.70) 0%, transparent 72%),
		radial-gradient(circle at 88% 88%, rgba(196, 214, 236, 0.34) 0%, transparent 68%),
		linear-gradient(142deg, rgba(255, 255, 255, 0.74) 0%, rgba(240, 246, 253, 0.56) 100%);
	-webkit-backdrop-filter: blur(22px) saturate(140%);
	backdrop-filter: blur(22px) saturate(140%);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 194, 0.26);
	border-bottom: 1px solid rgba(144, 162, 186, 0.32);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.88),
		inset -1px -1px 0 rgba(146, 164, 188, 0.18),
		6rpx 16rpx 40rpx rgba(96, 118, 146, 0.14);
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.h5-tag {
	align-self: flex-start;
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		135deg,
		rgba(214, 230, 246, 0.74) 0%,
		rgba(200, 218, 238, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.86);
	border-left: 1px solid rgba(255, 255, 255, 0.80);
	font-size: 20rpx;
	color: #35506B;
	font-weight: 500;
}

.h5-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #202A36;
}

.h5-desc {
	font-size: 24rpx;
	color: #5A687A;
	line-height: 1.55;
}

.h5-url-box {
	padding: 18rpx 20rpx;
	border-radius: 16rpx;
	background: linear-gradient(
		140deg,
		rgba(228, 237, 248, 0.52) 0%,
		rgba(246, 250, 255, 0.62) 100%
	);
	border-top: 1px solid rgba(154, 172, 194, 0.22);
	border-left: 1px solid rgba(154, 172, 194, 0.18);
	border-right: 1px solid rgba(255, 255, 255, 0.80);
	border-bottom: 1px solid rgba(255, 255, 255, 0.86);
	display: flex;
	flex-direction: column;
	gap: 6rpx;
}

.h5-url-label {
	font-size: 20rpx;
	color: #79879A;
}

.h5-url-value {
	font-size: 23rpx;
	color: #263342;
	word-break: break-all;
}

.h5-tip {
	font-size: 23rpx;
	color: #3A6051;
	line-height: 1.5;
}

/* 底部固定毛玻璃操作栏 */
.bottom-bar {
	position: relative;
	z-index: 10;
	flex-shrink: 0;
	padding: 18rpx 24rpx calc(22rpx + env(safe-area-inset-bottom));
	background: linear-gradient(
		148deg,
		rgba(255, 255, 255, 0.82) 0%,
		rgba(241, 247, 254, 0.70) 100%
	);
	-webkit-backdrop-filter: blur(24px) saturate(145%);
	backdrop-filter: blur(24px) saturate(145%);
	border-top: 1px solid rgba(255, 255, 255, 0.88);
	box-shadow:
		inset 0 1px 0 rgba(255, 255, 255, 0.90),
		0 -8rpx 28rpx rgba(96, 118, 146, 0.10);
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.selector-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
}

.pickers-group {
	display: flex;
	align-items: center;
	gap: 12rpx;
	flex-shrink: 0;
}

.mini-picker {
	height: 56rpx;
	padding: 0 20rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(236, 244, 253, 0.58) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 170, 192, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.84),
		2rpx 4rpx 10rpx rgba(108, 128, 154, 0.09);
	display: flex;
	align-items: center;
	gap: 6rpx;
}

.mini-picker-text {
	font-size: 23rpx;
	color: #263342;
	font-weight: 500;
	white-space: nowrap;
}

.demo-pill {
	height: 56rpx;
	padding: 0 20rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		135deg,
		rgba(218, 232, 248, 0.72) 0%,
		rgba(202, 220, 242, 0.56) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.88);
	border-left: 1px solid rgba(255, 255, 255, 0.82);
	border-right: 1px solid rgba(140, 168, 198, 0.28);
	border-bottom: 1px solid rgba(140, 168, 198, 0.32);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;

	&:active {
		transform: scale(0.95);
	}
}

.demo-pill-text {
	font-size: 22rpx;
	color: #325274;
	font-weight: 600;
	white-space: nowrap;
}

.import-primary-btn {
	height: 86rpx;
	border-radius: 999rpx;
	background: linear-gradient(138deg, #526780 0%, #3A4C63 100%);
	border-top: 1px solid rgba(255, 255, 255, 0.38);
	border-left: 1px solid rgba(255, 255, 255, 0.30);
	border-right: 1px solid rgba(34, 46, 62, 0.30);
	border-bottom: 1px solid rgba(28, 40, 54, 0.38);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.30),
		4rpx 10rpx 22rpx rgba(60, 80, 108, 0.24);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.14s ease, opacity 0.14s ease;

	&:active {
		transform: scale(0.985);
		opacity: 0.92;
	}

	&.is-loading {
		opacity: 0.72;
	}
}

.import-primary-text {
	font-size: 29rpx;
	font-weight: 500;
	color: #F7FAFE;
	letter-spacing: 2rpx;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	.glass-top-chrome,
	.bottom-bar,
	.h5-fallback-card {
		background: rgba(247, 250, 254, 0.96);
	}
}
</style>
