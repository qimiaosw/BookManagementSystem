<template>
  <el-main class="book-home">
    <!-- 优化后的背景层 -->
    <div class="background-overlay"></div>

    <!-- 顶部导航 -->
    <header class="header">
      <img
        src="../../assets/images/校徽原图.jpg"
        alt="Logo"
        class="logo"
        loading="lazy"
      >
      <div class="header-right">
        <span class="platform-name">智慧图书空间</span>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <div class="title-container">
        <h1 class="chinese-title">书海领航</h1>
        <span class="english-title">Knowledge Navigator</span>
      </div>

      <el-button
        type="primary"
        class="enter-btn"
        @click="navigateToLibrary"
        round
        :loading="isNavigating"
      >
        <template v-if="!isNavigating">
          进入知识海洋
          <i class="el-icon-right enter-icon"></i>
        </template>
      </el-button>

      <!-- 快速入口 -->
      <div class="quick-access">
        <el-tooltip
          v-for="(item, index) in quickActions"
          :key="index"
          :content="item.tooltip"
          placement="top"
        >
          <el-button
            type="text"
            class="access-btn"
            @click="item.action"
          >
            <i :class="'el-icon-' + item.icon"></i>
            {{ item.label }}
          </el-button>
        </el-tooltip>
      </div>
    </main>

    <!-- 公告区 -->
    <footer class="announcements">
      <div class="announcement-header">
        <h2 class="announcement-title">系统公告</h2>
        <el-button
          type="text"
          @click="toggleAnnouncements"
          class="toggle-btn"
        >
          {{ showAnnouncements ? '收起' : '展开' }}
          <i :class="'el-icon-arrow-' + (showAnnouncements ? 'up' : 'down')"></i>
        </el-button>
      </div>

      <el-collapse-transition>
        <div v-show="showAnnouncements">
          <el-skeleton :rows="3" animated v-if="isLoading" />
          <el-empty description="暂无公告" v-else-if="!announcements.length && !fetchError" />
          <el-alert
            v-else-if="fetchError"
            :title="fetchError"
            type="error"
            show-icon
            closable
            @close="fetchError = null"
          />
          <template v-else>
            <div
              v-for="notice in announcements"
              :key="notice.id"
              class="announcement-card"
            >
              <div class="announcement-header">
                <span class="announcement-date">{{ notice.date }}</span>
                <h3 class="announcement-title">{{ notice.title }}</h3>
              </div>
              <p class="announcement-content">{{ notice.description }}</p>
            </div>
          </template>
        </div>
      </el-collapse-transition>
    </footer>
  </el-main>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      // 删除用户状态相关数据
      // 公告状态
      showAnnouncements: false,
      announcements: [],
      isLoading: false,
      fetchError: null,

      // 快速操作
      quickActions: [
        {
          label: '借阅指南',
          icon: 'notebook',
          tooltip: '查看图书借阅规则',
          action: () => this.$router.push('/guide')
        },
        {
          label: '数据统计',
          icon: 'histogram',
          tooltip: '查看数据统计',
          action: () => this.$router.push('/receptionDashBoard')
        }
      ],

      // 定时器
      refreshTimer: null
    }
  },
  mounted() {
    this.fetchAnnouncements()
    // 每5分钟自动刷新公告
    this.refreshTimer = setInterval(this.fetchAnnouncements, 5 * 60 * 1000)
  },
  beforeDestroy() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
    }
  },
  methods: {
    // 日期格式化
    formatDate(dateString) {
      const date = new Date(dateString)
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
    },

    // 获取公告信息
    async fetchAnnouncements() {
      try {
        this.isLoading = true
        this.fetchError = null

        // 使用完整的URL并添加错误处理
        const response = await axios.get('http://localhost:8089/api/reception/notices', {
          timeout: 5000 // 设置超时时间
        })

        // 检查响应状态码和数据结构
        if (response.status === 200) {
          // 根据实际响应结构调整
          const responseData = response.data

          // 如果后端返回格式是 {code: 200, data: [...]}
          if (responseData.code === 200) {
            this.announcements = responseData.data.map(notice => ({
              id: notice.noticeId,
              title: notice.noticeTitle,
              description: notice.noticeContent,
              date: this.formatDate(notice.createTime)
            }))
          }
          // 如果后端直接返回数组
          else if (Array.isArray(responseData)) {
            this.announcements = responseData.map(notice => ({
              id: notice.noticeId,
              title: notice.noticeTitle,
              description: notice.noticeContent,
              date: this.formatDate(notice.createTime)
            }))
          } else {
            throw new Error('无效的响应格式')
          }
        } else {
          throw new Error(`请求失败，状态码: ${response.status}`)
        }
      } catch (error) {
        console.error('获取公告信息失败:', error)
        this.fetchError = error.message || '获取公告失败，请检查网络连接'
      } finally {
        this.isLoading = false
      }
    },

    handleUserCommand(command) {
      switch (command) {
        case 'profile':
          this.$router.push('/profile')
          break
        case 'logout':
          this.isLoggedIn = false
          break
      }
    },

    // 删除用户命令处理方法
    // navigateToLibrary 方法保持不变
    navigateToLibrary() {
      this.isNavigating = true
      setTimeout(() => {
        this.$router.push('/login/')
        this.isNavigating = false
      }, 300)
    },

    toggleAnnouncements() {
      this.showAnnouncements = !this.showAnnouncements
    }
  }
}
</script>

<style scoped>
/* 优化后的CSS - 添加CSS变量便于主题管理 */
:root {
  --primary-color: #8b7355;
  --text-dark: #000000;
  --text-medium: #574430;
  --text-light: #000000;
  --bg-glass: rgba(245, 241, 237, 0.86);
  --border-light: #e0d6c9;
  --transition-base: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.book-home {
  min-height: 100vh;
  background:
    linear-gradient(rgba(245, 241, 237, 0.2), rgba(245, 241, 237, 0.4)),
    url('../../assets/images/生成图书管理系统前台背景图.png') no-repeat center/cover;
  color: var(--text-medium);
  display: flex;
  flex-direction: column;
  position: relative;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(
    circle at 50% 30%,
    rgba(255, 255, 255, 0.4) 0%,
    rgba(255, 249, 242, 0.2) 100%
  );
  z-index: 0;
  backdrop-filter: blur(2px);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 5%;
  background: var(--bg-glass);
  border-bottom: 1px solid var(--border-light);
  box-shadow: 0 2px 8px rgba(94, 71, 44, 0.08);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(5px);
}

.logo {
  height: 40px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(94, 71, 44, 0.1);
  transition: var(--transition-base);
}

.logo:hover {
  transform: scale(1.05);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.platform-name {
  font-family: '思源宋体', serif;
  font-size: 1.4rem;
  color: var(--text-dark);
  font-weight: 500;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
  position: relative;
  z-index: 1;
}

.title-container {
  text-align: center;
  margin-bottom: 3rem;
  animation: fadeInUp 0.8s ease-out;
}

.chinese-title {
  font-family: '华文行楷', cursive;
  font-size: clamp(3rem, 6vw, 4.5rem);
  color: var(--text-dark);
  text-shadow: 1px 1px 2px rgb(255, 255, 255);
  margin-bottom: 0.5rem;
  line-height: 1.2;
}

.english-title {
  font-size: clamp(1.25rem, 2.5vw, 2.0rem);
  color: var(--text-light);
  letter-spacing: 0.1em;
  display: block;
  font-weight: 300;
}

.enter-btn {
  background: var(--primary-color);
  border: 1px solid #756046;
  color: white;
  padding: 1.2rem 3.5rem;
  font-size: clamp(1.3rem, 3.0vw, 2.0rem);
  transition: var(--transition-base);
  min-width: 250px;
}

.enter-btn:hover {
  background: #916d48;
  box-shadow: 0 4px 12px rgba(94, 71, 44, 0.2);
  transform: translateY(-3px);
}

.enter-btn:active {
  transform: translateY(0);
}

.enter-icon {
  margin-left: 8px;
  transition: transform 0.3s ease;
}

.enter-btn:hover .enter-icon {
  transform: translateX(3px);
}

.quick-access {
  margin-top: 2rem;
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  justify-content: center;
  animation: fadeIn 0.8s ease-out 0.3s both;
}

.access-btn {
  font-size: clamp(0.9rem, 1.5vw, 1.1rem);
  color: var(--text-dark) !important;
  transition: var(--transition-base);
}

.access-btn:hover {
  color: var(--primary-color) !important;
}

.announcements {
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.80) !important;
  backdrop-filter: blur(3px);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 16px;
  margin: 1.5rem 5%;
  z-index: 2;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.announcement-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.announcement-title {
  margin: 0;
  font-size: 1.3rem;
  color: var(--text-dark);
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.9rem;
  color: var(--text-light);
}

.announcement-card {
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid #eee6dd;
  border-radius: 12px;
  padding: 1.2rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 6px rgba(94, 71, 44, 0.05);
  transition: var(--transition-base);
}

.announcement-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(94, 71, 44, 0.1);
}

.announcement-date {
  font-size: 0.85rem;
  color: var(--text-light);
  display: block;
  margin-bottom: 0.5rem;
}

.announcement-content {
  color: var(--text-medium);
  line-height: 1.7;
  margin-top: 0.8rem;
}

/* 动画定义 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .header {
    padding: 12px 3%;
  }

  .main-content {
    padding: 1.5rem 0;
  }

  .announcements {
    margin: 1rem 3%;
    padding: 1rem;
  }

  .quick-access {
    gap: 1rem;
  }
}

@media (max-width: 480px) {
  .platform-name {
    display: none;
  }

  .enter-btn {
    padding: 1rem 2rem;
    min-width: 200px;
  }

  .header-right {
    gap: 10px;
  }

  .announcement-card {
    padding: 1rem;
  }

  .announcement-title {
    font-size: 1.1rem;
  }
}
</style>
