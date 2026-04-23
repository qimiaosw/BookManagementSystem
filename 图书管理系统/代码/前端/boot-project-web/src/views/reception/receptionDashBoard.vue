<template>
  <div class="book-charts-container" :style="backgroundStyle">
    <!-- 返回按钮 -->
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

    <div class="content-wrapper">
      <div class="page-header">
        <h1 class="page-title">图书数据可视化</h1>
        <p class="page-subtitle">全方位了解图书馆藏书情况</p>
      </div>

      <el-row :gutter="20">
        <!-- 图书类别分布饼图 -->
        <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
          <el-card class="chart-card" shadow="hover">
            <div slot="header" class="chart-header">
              <i class="el-icon-pie-chart"></i>
              <span>图书类别分布</span>
            </div>
            <div class="chart-wrapper" ref="pieChart"></div>
          </el-card>
        </el-col>

        <!-- 图书价格分布柱状图 -->
        <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
          <el-card class="chart-card" shadow="hover">
            <div slot="header" class="chart-header">
              <i class="el-icon-data-analysis"></i>
              <span>图书价格分布</span>
            </div>
            <div class="chart-wrapper" ref="barChart"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- TOP10图书库存折线图 -->
      <el-card class="chart-card top-chart" shadow="hover">
        <div slot="header" class="chart-header">
          <i class="el-icon-trend-charts"></i>
          <span>库存量TOP10图书</span>
        </div>
        <div class="chart-wrapper" ref="lineChart"></div>
      </el-card>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-progress type="circle" :percentage="70" :width="80" :show-text="false" indeterminate></el-progress>
        <p class="loading-text">数据加载中...</p>
      </div>

      <!-- 错误提示 -->
      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        :closable="true"
        show-icon
        class="status-alert"
        @close="errorMessage = ''"
      />
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import axios from 'axios'
import backgroundImage from '../../assets/images/生成图书管理系统前台背景图.png'

export default {
  data() {
    return {
      categoryStats: [],
      priceDistribution: [],
      books: [],
      pieChart: null,
      barChart: null,
      lineChart: null,
      loading: false,
      errorMessage: '',
      backgroundImage: backgroundImage
    }
  },
  computed: {
    backgroundStyle() {
      return {
        backgroundImage: `url(${this.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        padding: '30px'
      }
    }
  },
  mounted() {
    this.fetchData()
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    if (this.pieChart) {
      try {
        this.pieChart.dispose()
      } catch (e) {
        console.error('饼图销毁失败:', e)
      }
    }
    if (this.barChart) {
      try {
        this.barChart.dispose()
      } catch (e) {
        console.error('柱状图销毁失败:', e)
      }
    }
    if (this.lineChart) {
      try {
        this.lineChart.dispose()
      } catch (e) {
        console.error('折线图销毁失败:', e)
      }
    }
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    async fetchData() {
      this.loading = true
      this.errorMessage = ''

      try {
        const requests = [
          axios.get('http://localhost:8089/api/reception/books/category-stats', {
            timeout: 5000
          }).catch(e => {
            console.error('分类统计请求失败:', e)
            return { data: { data: [] } }
          }),
          axios.get('http://localhost:8089/api/reception/books/price-distribution', {
            timeout: 5000
          }).catch(e => {
            console.error('价格分布请求失败:', e)
            return { data: { data: [] } }
          }),
          axios.get('http://localhost:8089/api/reception/books/all', {
            timeout: 5000
          }).catch(e => {
            console.error('图书列表请求失败:', e)
            return { data: { data: [] } }
          })
        ]

        const [categoryRes, priceRes, booksRes] = await Promise.all(requests)

        if (!categoryRes.data.data || !priceRes.data.data || !booksRes.data.data) {
          throw new Error('获取的数据不完整，请检查API响应')
        }

        this.categoryStats = categoryRes.data.data || []
        this.priceDistribution = priceRes.data.data || []
        this.books = booksRes.data.data || []

        this.$nextTick(() => {
          this.initPieChart()
          this.initBarChart()
          this.initLineChart()
        })
      } catch (error) {
        console.error('数据获取失败:', error)
        this.errorMessage = `获取数据失败: ${error.message || '请检查网络连接'}`
      } finally {
        this.loading = false
      }
    },

    initPieChart() {
      if (!this.$refs.pieChart) return

      if (this.pieChart) {
        this.pieChart.dispose()
      }

      this.pieChart = echarts.init(this.$refs.pieChart)

      const chartData = this.categoryStats.length > 0
        ? this.categoryStats.map(item => ({
          value: item.count,
          name: item.category
        }))
        : [{ value: 1, name: '暂无数据' }]

      const option = {
        backgroundColor: 'transparent',
        title: {
          text: '图书类别占比',
          left: 'center',
          top: 10,
          textStyle: {
            color: '#2c3e50',
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#ddd',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          data: this.categoryStats.map(item => item.category) || ['暂无数据'],
          textStyle: {
            color: '#2c3e50'
          }
        },
        series: [{
          name: '图书类别',
          type: 'pie',
          radius: ['45%', '70%'],
          avoidLabelOverlap: false,
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '16',
              fontWeight: 'bold',
              formatter: '{b}\n{c} ({d}%)'
            }
          },
          labelLine: {
            show: false
          },
          data: chartData,
          itemStyle: {
            borderRadius: 5,
            borderColor: '#fff',
            borderWidth: 2
          },
          animationType: 'scale',
          animationEasing: 'elasticOut',
          animationDelay: function (idx) {
            return Math.random() * 200;
          }
        }],
        color: [
          '#5470c6', '#91cc75', '#fac858', '#ee6666',
          '#73c0de', '#3ba272', '#fc8452', '#9a60b4',
          '#ea7ccc', '#17b3a3', '#b6a2de', '#5ab1ef'
        ]
      }

      try {
        this.pieChart.setOption(option)
      } catch (e) {
        console.error('饼图渲染失败:', e)
      }
    },

    initBarChart() {
      if (!this.$refs.barChart) return

      if (this.barChart) {
        this.barChart.dispose()
      }

      this.barChart = echarts.init(this.$refs.barChart)

      const xAxisData = this.priceDistribution.length > 0
        ? this.priceDistribution.map(item => item.price_range)
        : ['暂无数据']

      const seriesData = this.priceDistribution.length > 0
        ? this.priceDistribution.map(item => item.count)
        : [0]

      const option = {
        backgroundColor: 'transparent',
        title: {
          text: '各价格区间图书数量',
          left: 'center',
          top: 10,
          textStyle: {
            color: '#2c3e50',
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#ddd',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: xAxisData,
          axisLabel: {
            rotate: 30,
            color: '#2c3e50'
          },
          axisLine: {
            lineStyle: {
              color: '#2c3e50'
            }
          },
          axisTick: {
            alignWithLabel: true
          }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          axisLabel: {
            color: '#2c3e50'
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#2c3e50'
            }
          },
          splitLine: {
            lineStyle: {
              color: ['#eee'],
              opacity: 0.5
            }
          }
        },
        series: [{
          name: '数量',
          type: 'bar',
          barWidth: '60%',
          data: seriesData,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 0.5, color: '#188df0' },
              { offset: 1, color: '#188df0' }
            ]),
            borderRadius: [4, 4, 0, 0],
            borderColor: '#fff',
            borderWidth: 1
          },
          label: {
            show: true,
            position: 'top',
            color: '#2c3e50',
            fontWeight: 'bold'
          },
          animationDelay: function (idx) {
            return idx * 100;
          }
        }],
        animationEasing: 'elasticOut',
        animationDelayUpdate: function (idx) {
          return idx * 5;
        }
      }

      try {
        this.barChart.setOption(option)
      } catch (e) {
        console.error('柱状图渲染失败:', e)
      }
    },

    initLineChart() {
      if (!this.$refs.lineChart) return

      if (this.lineChart) {
        this.lineChart.dispose()
      }

      this.lineChart = echarts.init(this.$refs.lineChart)

      let top10Books = []
      if (this.books.length > 0) {
        const sortedBooks = [...this.books].sort((a, b) => b.bookStore - a.bookStore)
        top10Books = sortedBooks.slice(0, 10)
      } else {
        top10Books = [{ bookName: '暂无数据', bookStore: 0 }]
      }

      const xAxisData = top10Books.map(book => book.bookName)
      const seriesData = top10Books.map(book => book.bookStore)
      const maxIndex = seriesData.indexOf(Math.max(...seriesData))

      const option = {
        backgroundColor: 'transparent',
        title: {
          text: '库存量最高的10本图书',
          left: 'center',
          top: 10,
          textStyle: {
            color: '#2c3e50',
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: function(params) {
            const book = top10Books[params[0].dataIndex]
            return `<strong>${book.bookName}</strong><br/>库存量: <span style="color:#ee6666;font-weight:bold">${book.bookStore}</span>`
          },
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#ddd',
          borderWidth: 1,
          textStyle: {
            color: '#333'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: xAxisData,
          axisLabel: {
            interval: 0,
            rotate: 30,
            color: '#2c3e50',
            fontSize: 12
          },
          axisLine: {
            lineStyle: {
              color: '#2c3e50'
            }
          },
          axisTick: {
            alignWithLabel: true
          }
        },
        yAxis: {
          type: 'value',
          name: '库存量',
          nameTextStyle: {
            color: '#2c3e50',
            padding: [0, 0, 0, 40]
          },
          axisLabel: {
            color: '#2c3e50'
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: '#2c3e50'
            }
          },
          splitLine: {
            lineStyle: {
              color: ['#eee'],
              opacity: 0.5
            }
          }
        },
        series: [{
          name: '库存量',
          type: 'line',
          symbolSize: 10,
          data: seriesData.map((value, index) => ({
            value,
            itemStyle: {
              color: index === maxIndex ? '#ee6666' : '#5470c6'
            }
          })),
          lineStyle: {
            width: 3,
            shadowColor: 'rgba(0, 0, 0, 0.2)',
            shadowBlur: 5,
            shadowOffsetY: 3
          },
          itemStyle: {
            borderWidth: 2,
            borderColor: '#fff'
          },
          label: {
            show: true,
            position: 'top',
            color: '#2c3e50',
            fontWeight: 'bold',
            formatter: function(params) {
              return params.value > 0 ? params.value : ''
            }
          },
          markPoint: {
            data: [
              {
                type: 'max',
                name: '最高库存',
                symbol: 'circle',
                symbolSize: 20,
                itemStyle: {
                  color: '#ee6666'
                },
                label: {
                  color: '#fff',
                  backgroundColor: '#ee6666',
                  borderRadius: 10,
                  padding: [3, 5],
                  formatter: '最高'
                }
              }
            ]
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgba(84, 112, 198, 0.5)'
              },
              {
                offset: 1,
                color: 'rgba(84, 112, 198, 0.1)'
              }
            ])
          }
        }],
        color: ['#5470c6']
      }

      try {
        this.lineChart.setOption(option)
      } catch (e) {
        console.error('折线图渲染失败:', e)
      }
    },

    handleResize() {
      if (this.pieChart) {
        try {
          this.pieChart.resize()
        } catch (e) {
          console.error('饼图重绘失败:', e)
        }
      }
      if (this.barChart) {
        try {
          this.barChart.resize()
        } catch (e) {
          console.error('柱状图重绘失败:', e)
        }
      }
      if (this.lineChart) {
        try {
          this.lineChart.resize()
        } catch (e) {
          console.error('折线图重绘失败:', e)
        }
      }
    },

    handleLogout() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped lang="scss">
.book-charts-container {
  position: relative;
  min-height: 100vh;
  padding: 30px;
  box-sizing: border-box;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.85);
    z-index: 0;
  }
}

.content-wrapper {
  position: relative;
  z-index: 1;
  max-width: 1400px;
  margin: 0 auto;
  animation: fadeIn 0.6s ease-out;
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

.chart-card {
  border-radius: 12px;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  margin-bottom: 25px;
  overflow: hidden;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
  }

  /* 使用 ::v-deep() 伪类替代 /deep/ */
  ::v-deep(.el-card__header) {
    background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ed 100%);
    border-bottom: 1px solid #e6ebf5;
    padding: 15px 20px;
  }
}

.top-chart {
  margin-top: 25px;
}

.chart-header {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  align-items: center;

  i {
    margin-right: 8px;
    font-size: 18px;
    color: #3498db;
  }
}

.chart-wrapper {
  height: 400px;
  width: 100%;
  min-height: 300px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;

  .loading-text {
    margin-top: 20px;
    color: #5a5a5a;
    font-size: 16px;
  }
}

.status-alert {
  margin-top: 20px;
  border-radius: 8px;
}

/* 返回按钮样式 */
.header-container {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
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
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  border: none;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(-5px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 992px) {
  .content-wrapper {
    padding: 20px;
  }

  .page-title {
    font-size: 2rem !important;
  }

  .page-subtitle {
    font-size: 1rem !important;
  }

  .chart-wrapper {
    height: 350px;
  }
}

@media (max-width: 768px) {
  .book-charts-container {
    padding: 15px;
  }

  .page-title {
    font-size: 1.8rem !important;
  }

  .chart-wrapper {
    height: 300px;
  }

  .return-btn {
    right: 20px;
    top: 20px;
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
}
</style>
