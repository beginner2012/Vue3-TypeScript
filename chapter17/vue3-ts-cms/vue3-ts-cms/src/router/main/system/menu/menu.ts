import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/system',
  'menu',
  () => import('@/views/main/system/menu/menu.vue')
)
