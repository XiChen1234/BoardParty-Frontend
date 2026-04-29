import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../layout/LayoutComponents.vue'
import GameWall from '../views/tabView/GameView.vue'
import Rank from '../views/tabView/RankView.vue'
import Group from '../views/tabView/GroupView.vue'
import Profile from '../views/tabView/ProfileView.vue'
import GroupDetailView from '../views/group/GroupDetailView.vue'
import GroupCreateView from '../views/group/GroupCreatView.vue'
import PunishmentView from '../views/PunishmentView.vue'
import LoginView from '../views/LoginView.vue'

import TempView from '../views/temp/TempView.vue'
import GroupEditView from '@/views/group/GroupEditView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/list',
    },
    {
      path: '/',
      component: Layout,
      children: [
        // 以下是tab页面
        {
          path: 'list',
          name: 'list',
          component: GameWall,
          meta: { title: '桌游' },
        },
        {
          path: 'rank',
          name: 'rank',
          component: Rank,
          meta: { title: '排行' },
        },
        {
          path: 'group',
          name: 'group',
          component: Group,
          meta: { title: '小圈' },
        },
        {
          path: 'profile',
          name: 'profile',
          component: Profile,
          meta: { title: '我的' },
        },
        // 以下是不带tab的页面
        {
          path: 'punishment',
          name: 'punishment',
          component: PunishmentView,
          meta: { title: '惩罚', backPath: '/list' },
        },
        {
          path: 'group/:id',
          name: 'group-detail',
          component: GroupDetailView,
          meta: { title: '小圈详情', backPath: '/group' },
        },
        {
          path: 'group/create',
          name: 'group-create',
          component: GroupCreateView,
          meta: { title: '创建小圈', backPath: '/group' },
        },
        {
          path: 'group/:id/edit',
          name: 'group-edit',
          component: GroupEditView,
          meta: { title: '编辑小圈', backPath: '/group/:id' },
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: '登录' },
    },
    {
      path: '/test',
      name: 'test',
      component: TempView,
      meta: { title: '测试' },
    },
  ],
})

export default router
