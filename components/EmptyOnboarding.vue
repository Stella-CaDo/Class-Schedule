<template>
	<view class="empty-wrap">
		<!-- 四层标准化流光磨砂玻璃引导卡 -->
		<view class="empty-card">
			<view class="empty-layer-iridescence" aria-hidden="true"></view>
			<view class="empty-layer-specular" aria-hidden="true"></view>

			<view class="empty-layer-content">
				<view class="emblem">
					<view class="emblem-grid">
						<view class="emblem-cell c1"></view>
						<view class="emblem-cell c2"></view>
						<view class="emblem-cell c3"></view>
						<view class="emblem-cell c4"></view>
					</view>
				</view>

				<text class="empty-title">尚未导入课表</text>

				<!-- 简洁 3 步导入指引毛玻璃槽 -->
				<view class="steps-box">
					<view class="step-item">
						<view class="step-num"><text class="step-num-text">1</text></view>
						<view class="step-body">
							<text class="step-title">登录学校教务系统</text>
						</view>
					</view>
					<view class="step-divider"></view>
					<view class="step-item">
						<view class="step-num"><text class="step-num-text">2</text></view>
						<view class="step-body">
							<text class="step-title">打开「个人课表」页</text>
						</view>
					</view>
					<view class="step-divider"></view>
					<view class="step-item">
						<view class="step-num"><text class="step-num-text">3</text></view>
						<view class="step-body">
							<text class="step-title">点击底部一键导入</text>
						</view>
					</view>
				</view>

				<view class="cta-btn" @tap="onGoImport">
					<text class="cta-btn-text">去导入教务课表</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
const emit = defineEmits(['go-import']);

function onGoImport() {
	emit('go-import');
}
</script>

<style lang="scss" scoped>
.empty-wrap {
	position: relative;
	z-index: 2;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 36rpx 40rpx 64rpx;
}

/* Layer 1: 基底磨砂层 */
.empty-card {
	position: relative;
	width: 100%;
	max-width: 620rpx;
	border-radius: 36rpx;
	background: linear-gradient(
		142deg,
		rgba(255, 255, 255, 0.74) 0%,
		rgba(241, 247, 254, 0.56) 100%
	);
	-webkit-backdrop-filter: blur(24px) saturate(142%);
	backdrop-filter: blur(24px) saturate(142%);
	border-top: 1px solid rgba(255, 255, 255, 0.92);
	border-left: 1px solid rgba(255, 255, 255, 0.86);
	border-right: 1px solid rgba(152, 170, 194, 0.26);
	border-bottom: 1px solid rgba(144, 162, 186, 0.32);
	box-shadow:
		6rpx 18rpx 44rpx rgba(96, 118, 146, 0.14),
		2rpx 5rpx 14rpx rgba(96, 118, 146, 0.06);
	overflow: hidden;
	isolation: isolate;
}

/* Layer 2: 低饱和流光折射层 */
.empty-layer-iridescence {
	position: absolute;
	inset: 0;
	z-index: 1;
	pointer-events: none;
	background-image:
		radial-gradient(ellipse 68% 48% at 10% 8%, rgba(255, 255, 255, 0.72) 0%, rgba(226, 240, 255, 0.24) 44%, transparent 74%),
		radial-gradient(circle at 88% 88%, rgba(206, 200, 232, 0.30) 0%, rgba(190, 218, 236, 0.14) 44%, transparent 74%);
}

/* Layer 3: 左上光源高光倒角层 */
.empty-layer-specular {
	position: absolute;
	inset: 0;
	z-index: 2;
	pointer-events: none;
	border-radius: inherit;
	background: linear-gradient(
		135deg,
		rgba(255, 255, 255, 0.48) 0%,
		rgba(255, 255, 255, 0.12) 28%,
		transparent 56%
	);
	box-shadow:
		inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.90),
		inset -1px -1px 0 rgba(146, 164, 188, 0.18);
}

/* Layer 4: 内容承载层 */
.empty-layer-content {
	position: relative;
	z-index: 3;
	padding: 46rpx 36rpx 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.emblem {
	width: 96rpx;
	height: 96rpx;
	border-radius: 28rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.84) 0%,
		rgba(235, 243, 252, 0.58) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.94);
	border-left: 1px solid rgba(255, 255, 255, 0.88);
	border-right: 1px solid rgba(152, 170, 194, 0.24);
	border-bottom: 1px solid rgba(144, 162, 186, 0.28);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.86),
		3rpx 8rpx 18rpx rgba(108, 130, 158, 0.12);
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 24rpx;
}

.emblem-grid {
	width: 48rpx;
	height: 48rpx;
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 6rpx;
}

.emblem-cell {
	border-radius: 9rpx;
	border-top: 1px solid rgba(255, 255, 255, 0.88);
	border-left: 1px solid rgba(255, 255, 255, 0.82);
	box-shadow: 1rpx 2rpx 4rpx rgba(104, 126, 154, 0.14);
}

.c1 {
	background: linear-gradient(135deg, rgba(206, 228, 246, 0.88) 0%, rgba(176, 206, 232, 0.80) 100%);
}

.c2 {
	background: linear-gradient(135deg, rgba(242, 218, 224, 0.88) 0%, rgba(224, 188, 198, 0.80) 100%);
}

.c3 {
	background: linear-gradient(135deg, rgba(206, 232, 220, 0.88) 0%, rgba(174, 210, 194, 0.80) 100%);
}

.c4 {
	background: linear-gradient(135deg, rgba(224, 216, 244, 0.88) 0%, rgba(198, 186, 226, 0.80) 100%);
}

.empty-title {
	font-size: 36rpx;
	font-weight: 600;
	color: #202A36;
	letter-spacing: 1rpx;
}

.steps-box {
	width: 100%;
	margin-top: 34rpx;
	padding: 24rpx 24rpx;
	border-radius: 26rpx;
	background: linear-gradient(
		142deg,
		rgba(232, 240, 250, 0.48) 0%,
		rgba(248, 251, 255, 0.56) 100%
	);
	border-top: 1px solid rgba(154, 172, 194, 0.22);
	border-left: 1px solid rgba(154, 172, 194, 0.18);
	border-right: 1px solid rgba(255, 255, 255, 0.80);
	border-bottom: 1px solid rgba(255, 255, 255, 0.86);
	box-shadow: inset 1rpx 2rpx 6rpx rgba(118, 138, 164, 0.07);
}

.step-item {
	display: flex;
	align-items: center;
	gap: 18rpx;
}

.step-num {
	width: 42rpx;
	height: 42rpx;
	border-radius: 999rpx;
	background: linear-gradient(
		138deg,
		rgba(255, 255, 255, 0.90) 0%,
		rgba(236, 244, 253, 0.68) 100%
	);
	border-top: 1px solid rgba(255, 255, 255, 0.96);
	border-left: 1px solid rgba(255, 255, 255, 0.90);
	border-right: 1px solid rgba(150, 168, 192, 0.26);
	border-bottom: 1px solid rgba(144, 162, 186, 0.30);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.84),
		2rpx 4rpx 8rpx rgba(108, 128, 154, 0.10);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-top: 2rpx;
}

.step-num-text {
	font-size: 22rpx;
	font-weight: 600;
	color: #3B4F66;
}

.step-body {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.step-title {
	font-size: 26rpx;
	font-weight: 600;
	color: #24303E;
}

.step-divider {
	height: 18rpx;
	margin-left: 20rpx;
	border-left: 1px dashed rgba(142, 160, 184, 0.38);
	margin-top: 4rpx;
	margin-bottom: 4rpx;
}

.cta-btn {
	width: 100%;
	height: 88rpx;
	margin-top: 36rpx;
	border-radius: 999rpx;
	background: linear-gradient(138deg, #526780 0%, #3A4C63 100%);
	border-top: 1px solid rgba(255, 255, 255, 0.38);
	border-left: 1px solid rgba(255, 255, 255, 0.30);
	border-right: 1px solid rgba(34, 46, 62, 0.30);
	border-bottom: 1px solid rgba(28, 40, 54, 0.38);
	box-shadow:
		inset 1px 1px 0 rgba(255, 255, 255, 0.30),
		4rpx 10rpx 24rpx rgba(60, 80, 108, 0.24);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: transform 0.14s ease, opacity 0.14s ease;

	&:active {
		transform: scale(0.985);
		opacity: 0.92;
	}
}

.cta-btn-text {
	font-size: 29rpx;
	font-weight: 500;
	color: #F7FAFE;
	letter-spacing: 2rpx;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	.empty-card {
		background: rgba(247, 250, 254, 0.95);
	}
}
</style>
