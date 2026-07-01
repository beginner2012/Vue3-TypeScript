import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/analysis',
  'dashboard',
  () => import('@/views/main/analysis/dashboard/dashboard.vue')
)
