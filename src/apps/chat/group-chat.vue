<template>
  <div class="group-chat-list">
    <div class="page-header">
      <h2>群聊</h2>
      <p class="page-desc">加入感兴趣的群组，与社区成员交流</p>
    </div>

    <!-- 群组列表 -->
    <div class="group-list">
      <div 
        class="group-item" 
        v-for="group in groupList" 
        :key="group.id"
        @click="$router.push(`/group-chat/${group.id}`)"
      >
        <div class="group-avatar">
          <img :src="group.avatar" alt="群头像" v-if="group.avatar" />
          <div class="default-avatar" v-else>{{ group.name.charAt(0) }}</div>
        </div>
        <div class="group-info">
          <div class="group-name">{{ group.name }}</div>
          <div class="group-desc">{{ group.description }}</div>
          <div class="group-meta">
            <span class="online-count">{{ group.onlineCount }}人在线</span>
            <span class="unread-count" v-if="group.unreadCount > 0">{{ group.unreadCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 群组类型筛选 -->
    <div class="group-filter">
      <div 
        class="filter-item" 
        :class="{ active: activeFilter === 'all' }"
        @click="activeFilter = 'all'"
      >
        全部
      </div>
      <div 
        class="filter-item" 
        :class="{ active: activeFilter === 'member' }"
        @click="activeFilter = 'member'"
      >
        代理
      </div>
      <div 
        class="filter-item" 
        :class="{ active: activeFilter === 'vip' }"
        @click="activeFilter = 'vip'"
      >
        VIP代理
      </div>
      <div 
        class="filter-item" 
        :class="{ active: activeFilter === 'network' }"
        @click="activeFilter = 'network'"
      >
        网体
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 当前激活的筛选器
const activeFilter = ref('all')

// 群组列表数据
const groupList = ref([
  {
    id: 1,
    name: '大厅',
    description: '全站用户交流大厅',
    avatar: '',
    onlineCount: 1245,
    unreadCount: 3,
    type: 'global'
  },
  {
    id: 2,
    name: '代理交流群',
    description: '订阅代理专属交流群',
    avatar: '',
    onlineCount: 356,
    unreadCount: 0,
    type: 'member'
  },
  {
    id: 3,
    name: 'VIP代理精英群',
    description: 'VIP代理高端交流群',
    avatar: '',
    onlineCount: 89,
    unreadCount: 12,
    type: 'vip'
  },
  {
    id: 4,
    name: '网体发展群',
    description: '网体建设与发展交流',
    avatar: '',
    onlineCount: 267,
    unreadCount: 5,
    type: 'network'
  },
  {
    id: 5,
    name: 'AI技术交流',
    description: 'AI矿机技术讨论',
    avatar: '',
    onlineCount: 421,
    unreadCount: 0,
    type: 'global'
  },
  {
    id: 6,
    name: '制度解读群',
    description: '奖金制度深度解析',
    avatar: '',
    onlineCount: 189,
    unreadCount: 2,
    type: 'member'
  }
])
</script>

<style scoped>
.group-chat-list {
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

.group-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.group-item {
  background: white;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: transform 0.2s;
}

.group-item:hover {
  transform: translateY(-2px);
}

.group-avatar {
  width: 50px;
  height: 50px;
  margin-right: 12px;
}

.group-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: bold;
}

.group-info {
  flex: 1;
  min-width: 0;
}

.group-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.group-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.group-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.online-count {
  font-size: 12px;
  color: #999;
}

.unread-count {
  background: #f44336;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.group-filter {
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  background: white;
  display: flex;
  justify-content: space-around;
  padding: 12px 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.filter-item {
  font-size: 14px;
  color: #999;
  padding: 6px 12px;
  border-radius: 16px;
  cursor: pointer;
}

.filter-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}
</style>