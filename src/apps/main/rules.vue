<template>
  <div class="rules-page">
    <div class="page-header">
      <h2>奖金制度</h2>
      <p class="page-desc">简化、易懂、可落地的奖励机制</p>
    </div>

    <!-- 奖金制度卡片 -->
    <div class="rules-cards">
      <!-- 见点奖 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">🎯</i>
          <h3 class="rule-title">见点奖</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">在“你的网体”新增付费代理时，见点奖15U（紧缩归属，立即结算）</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">奖励层级：</span>
              <span class="value">向上5级</span>
            </div>
            <div class="detail-item">
              <span class="label">单次奖励：</span>
              <span class="value">15U</span>
            </div>
            <div class="detail-item">
              <span class="label">发放方式：</span>
              <span class="value">紧缩到拥有网体者</span>
            </div>
            <div class="detail-item">
              <span class="label">资格条件：</span>
              <span class="value">持有网体者才能拿见点</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 平级见点奖 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">👥</i>
          <h3 class="rule-title">平级见点奖</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">当下线获得见点奖时，沿直推链向上5级，每级1.5U（不找网体）</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">奖励层级：</span>
              <span class="value">向上5级</span>
            </div>
            <div class="detail-item">
              <span class="label">每级奖励：</span>
              <span class="value">1.5U</span>
            </div>
            <div class="detail-item">
              <span class="label">总奖励：</span>
              <span class="value">7.5U</span>
            </div>
            <div class="detail-item">
              <span class="label">触发条件：</span>
              <span class="value">直推拥有网体且获得见点奖</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 分红奖 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">💰</i>
          <h3 class="rule-title">分红奖</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">直推人数达到门槛（1人/2人），参与当日新增业绩池的分红</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">门槛1：</span>
              <span class="value">1个直推</span>
            </div>
            <div class="detail-item">
              <span class="label">门槛2：</span>
              <span class="value">2个直推</span>
            </div>
            <div class="detail-item">
              <span class="label">分红比例：</span>
              <span class="value">可配置</span>
            </div>
            <div class="detail-item">
              <span class="label">计算方式：</span>
              <span class="value">按当日新增业绩池比例</span>
            </div>
          </div>
        </div>
      </div>

      <!-- AI矿机 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">⛏️</i>
          <h3 class="rule-title">AI矿机</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">算力产出基础释放率0.5%/天，直推人数提升释放率，最高2.0%/天</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">基础释放率：</span>
              <span class="value">0.5%/天</span>
            </div>
            <div class="detail-item">
              <span class="label">直推加成：</span>
              <span class="value">每多直推1人+0.3%</span>
            </div>
            <div class="detail-item">
              <span class="label">释放率上限：</span>
              <span class="value">2.0%/天</span>
            </div>
            <div class="detail-item">
              <span class="label">结算方式：</span>
              <span class="value">每日定时结算</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 复购机制 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">🔄</i>
          <h3 class="rule-title">复购机制</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">每累计总收益≥350U，自动扣30U计入复购，重启收益周期</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">触发条件：</span>
              <span class="value">累计收益≥350U</span>
            </div>
            <div class="detail-item">
              <span class="label">复购金额：</span>
              <span class="value">30U</span>
            </div>
            <div class="detail-item">
              <span class="label">复购效果：</span>
              <span class="value">重启收益周期</span>
            </div>
            <div class="detail-item">
              <span class="label">收益清零：</span>
              <span class="value">触发后清零累计</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 走1留2紧缩机制 -->
      <div class="rule-card">
        <div class="card-header">
          <i class="rule-icon">🧬</i>
          <h3 class="rule-title">走1留2机制</h3>
        </div>
        <div class="card-content">
          <p class="rule-desc">灵活紧缩机制，付费立即结算，形成扁平化无限裂变结构</p>
          <div class="rule-details">
            <div class="detail-item">
              <span class="label">紧缩规则：</span>
              <span class="value">走1留2，走2留4...</span>
            </div>
            <div class="detail-item">
              <span class="label">结算方式：</span>
              <span class="value">付费立即结算</span>
            </div>
            <div class="detail-item">
              <span class="label">网体建立：</span>
              <span class="value">第3个直推开始</span>
            </div>
            <div class="detail-item">
              <span class="label">裂变模式：</span>
              <span class="value">无限层级裂变</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 奖金制度页面
</script>

<style scoped>
.rules-page {
  padding: 20px 16px 80px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  text-align: center;
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.page-desc {
  font-size: 14px;
  color: #999;
}

.rules-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rule-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 16px;
  display: flex;
  align-items: center;
}

.rule-icon {
  font-size: 24px;
  margin-right: 12px;
}

.rule-title {
  color: white;
  font-size: 16px;
  font-weight: bold;
  margin: 0;
}

.card-content {
  padding: 16px;
}

.rule-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 16px;
}

.rule-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.label {
  color: #999;
}

.value {
  color: #333;
  font-weight: 500;
}
</style>