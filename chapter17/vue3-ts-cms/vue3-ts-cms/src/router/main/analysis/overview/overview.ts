import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/analysis',
  'overview',
  () => import('@/views/main/analysis/overview/overview.vue')
)
