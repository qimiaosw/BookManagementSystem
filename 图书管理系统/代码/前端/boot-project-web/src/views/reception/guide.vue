<template>
  <el-main class="background">
    <div class="header-container">
      <el-button
        class="return-btn"
        type="primary"
        icon="el-icon-arrow-left"
        @click="handleLogout"
        circle
      >
      </el-button>
    </div>

    <div class="rules-container">
      <div class="page-header">
        <h1 class="page-title">图书借阅指南</h1>
        <p class="page-subtitle">简单五步，轻松完成图书借阅</p>
      </div>

      <div v-if="loading" class="loading">
        <el-icon class="is-loading" :size="24"><loading /></el-icon>
        <span>加载借阅指南中...</span>
      </div>

      <div v-else class="rules-grid">
        <el-card
          v-for="rule in rules"
          :key="rule.step"
          class="rule-card"
          shadow="hover"
        >
          <div slot="header" class="step-number">
            <span>步骤 {{ rule.step }}</span>
          </div>
          <div class="card-content">
            <div class="image-container" @click="showPreview(rule)">
              <img
                :src="getImageUrl(rule.imageId)"
                :alt="rule.description"
                class="rule-image"
              >
              <div class="step-badge">{{ rule.step }}</div>
            </div>
            <div class="rule-info">
              <h3>{{ rule.title }}</h3>
              <p>{{ rule.description }}</p>
              <el-button
                type="text"
                class="detail-btn"
                @click="showPreview(rule)"
              >
                查看详情 →
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <el-dialog
        :visible.sync="previewVisible"
        :title="currentRule.title"
        width="70%"
        top="5vh"
        :close-on-click-modal="true"
        :modal-append-to-body="true"
        custom-class="rule-dialog"
      >
        <div class="preview-content">
          <div class="preview-image-container">
            <img :src="previewImageUrl" class="preview-image">
            <div class="step-indicator">步骤 {{ currentRule.step }}</div>
          </div>
          <div class="preview-text">
            <h2>{{ currentRule.title }}</h2>
            <p>{{ currentRule.detailedDescription }}</p>
            <div class="step-progress">
              <el-steps :active="currentRule.step" align-center finish-status="success">
                <el-step v-for="r in rules" :key="r.step" :title="r.title"></el-step>
              </el-steps>
            </div>
          </div>
        </div>
        <div slot="footer" class="dialog-footer">
          <el-button
            v-if="currentRule.step > 1"
            @click="showPreview(rules[currentRule.step - 2])"
            class="nav-btn"
          >
            ← 上一步
          </el-button>
          <el-button
            type="primary"
            v-if="currentRule.step < rules.length"
            @click="showPreview(rules[currentRule.step])"
            class="nav-btn"
          >
            下一步 →
          </el-button>
          <el-button
            type="success"
            @click="previewVisible = false"
            class="close-btn"
          >
            完成
          </el-button>
        </div>
      </el-dialog>
    </div>
  </el-main>
</template>

<script>
import { Loading } from 'element-ui'

export default {
  components: {
    Loading
  },
  data() {
    return {
      frontendRules: [
        {
          step: 1,
          title: '输入学号',
          description: '使用信息查询功能查询您的信息',
          detailedDescription: '在图书馆系统中，首先需要输入您的学号进行身份验证。系统会自动检索您的个人信息和借阅记录，确保您有借阅权限。这是借书的第一步，也是保障图书安全的重要环节。',
          imageId: '1'
        },
        {
          step: 2,
          title: '查看图书',
          description: '根据书名或作者信息找到想看的图书',
          detailedDescription: '您可以通过多种方式查找图书：\n1. 在搜索栏中输入书名、作者或ISBN号\n2. 按分类浏览图书\n3. 查看热门推荐和新书推荐\n找到心仪的图书后，可以查看图书的详细信息、库存情况和位置。',
          imageId: '2'
        },
        {
          step: 3,
          title: '添加或删除图书',
          description: '找到想看的书可点击进行添加',
          detailedDescription: '选择图书后，您可以：\n1. 点击"添加"按钮将图书加入借阅清单\n2. 在借阅清单中查看已选图书\n3. 如需取消，点击"删除"按钮\n系统会实时显示您已选择的图书数量和总借阅天数。',
          imageId: '3'
        },
        {
          step: 4,
          title: '确定归还时间',
          description: '在借阅期限内归还图书',
          detailedDescription: '系统会根据图书类型自动计算最长借阅期限：\n- 普通图书：30天\n- 热门图书：15天\n- 参考书：7天\n您可以选择提前归还日期，到期前3天系统会发送提醒邮件。逾期归还将产生滞纳金。',
          imageId: '4'
        },
        {
          step: 5,
          title: '借阅成功',
          description: '如需继续阅读可办理续借',
          detailedDescription: '借阅成功后：\n1. 系统会生成电子借阅凭证\n2. 您可以到指定柜台领取图书\n3. 在"我的借阅"中查看借阅记录\n如需续借，可在到期前3天内在线申请，每本书最多续借2次。',
          imageId: '5'
        }
      ],
      rules: [],
      loading: true,
      previewVisible: false,
      previewImageUrl: '',
      currentRule: {}
    }
  },
  mounted() {
    this.fetchRuleImages()
  },
  methods: {
    fetchRuleImages() {
      setTimeout(() => {
        this.rules = this.frontendRules
        this.loading = false
      }, 800)
    },
    getImageUrl(id) {
      return `http://localhost:8089/api/reception/images/${id}`
    },
    showPreview(rule) {
      this.currentRule = rule
      this.previewImageUrl = this.getImageUrl(rule.imageId)
      this.previewVisible = true
    },
    handleLogout() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped lang="scss">
.background {
  position: relative;
  min-height: 100vh;
  padding: 30px;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('../../assets/images/生成图书管理系统前台背景图.png') no-repeat center/cover;
    filter: blur(2px);
    z-index: 0;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.85);
    z-index: 1;
  }
}

.header-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
  position: relative;
  z-index: 2;
}

.return-btn {
  position: fixed;
  right: 40px;
  top: 30px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  width: 50px;
  height: 50px;
  font-size: 18px;
  background: linear-gradient(135deg, #73a4d3 0%, #2575fc 100%);
  border: none;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(-5px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  }
}

.rules-container {
  max-width: 1200px;
  margin: 0 auto;
  animation: fadeIn 0.6s ease-out;
  position: relative;
  z-index: 2;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;

  .page-title {
    font-size: 2.5rem;
    color: #2c3e50;
    margin-bottom: 10px;
    font-weight: 600;
    background: linear-gradient(to right, #3498db, #2c3e50);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .page-subtitle {
    font-size: 1.1rem;
    color: #7f8c8d;
    margin-top: 0;
  }
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: #5a5a5a;
  font-size: 18px;
  position: relative;
  z-index: 2;

  .el-icon {
    margin-bottom: 15px;
    color: #3498db;
    animation: spin 1s linear infinite;
  }
}

.rules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 25px;
  margin-top: 20px;
  position: relative;
  z-index: 2;
}

.rule-card {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  border: none;
  background: white;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);

    .step-number {
      background: linear-gradient(135deg, #2575fc 0%, #358df3 100%);
    }
  }
}

.step-number {
  background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
  color: white;
  padding: 12px 15px;
  font-weight: bold;
  text-align: center;
  margin: -20px -20px 15px -20px;
  font-size: 16px;
  letter-spacing: 1px;
  transition: all 0.3s ease;
}

.card-content {
  padding: 15px;
}

.image-container {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
  height: 180px;
  cursor: pointer;

  .rule-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  .step-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }
}

.rule-info {
  h3 {
    margin: 0 0 12px 0;
    color: #2c3e50;
    font-size: 18px;
    font-weight: 600;
  }

  p {
    margin: 0 0 15px 0;
    color: #7f8c8d;
    font-size: 14px;
    line-height: 1.6;
    min-height: 44px;
  }

  .detail-btn {
    color: #3498db;
    font-weight: 500;
    padding: 0;
    cursor: pointer;

    &:hover {
      color: #2980b9;
    }
  }
}

.preview-content {
  display: flex;
  gap: 30px;
  padding: 10px;

  .preview-image-container {
    flex: 1;
    position: relative;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);

    .preview-image {
      width: 100%;
      height: 100%;
      min-height: 400px;
      object-fit: cover;
      display: block;
    }

    .step-indicator {
      position: absolute;
      bottom: 20px;
      right: 20px;
      background: rgba(52, 152, 219, 0.9);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: bold;
    }
  }

  .preview-text {
    flex: 1;
    padding: 10px 20px;

    h2 {
      color: #2c3e50;
      margin-top: 0;
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #eee;
    }

    p {
      color: #34495e;
      line-height: 1.8;
      font-size: 16px;
      white-space: pre-line;
      margin-bottom: 30px;
    }
  }
}

.step-progress {
  margin-top: 40px;

  ::v-deep(.el-step__title) {
    font-size: 13px;
  }
}

.rule-dialog {
  border-radius: 12px;
  overflow: hidden;
  z-index: 3000 !important;

  ::v-deep(.el-dialog__header) {
    border-bottom: 1px solid #eee;
    padding: 15px 20px;

    ::v-deep(.el-dialog__title) {
      color: #2c3e50;
      font-weight: 600;
    }
  }

  ::v-deep(.el-dialog__body) {
    padding: 20px;
  }
}

.rule-dialog {
  position: relative;
  margin-top: 5vh;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  overflow: hidden;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #eee;

  .nav-btn {
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
    }
  }

  .close-btn {
    background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
    border: none;
    padding: 10px 25px;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 992px) {
  .preview-content {
    flex-direction: column;

    .preview-image-container, .preview-text {
      width: 100%;
    }

    .preview-image-container {
      min-height: 300px;
    }
  }
}

@media (max-width: 768px) {
  .background {
    padding: 20px 15px;
  }

  .rules-grid {
    grid-template-columns: 1fr;
  }

  .return-btn {
    right: 20px;
    top: 20px;
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .page-title {
    font-size: 2rem !important;
  }

  .rule-dialog {
    width: 90% !important;
  }
}
</style>
