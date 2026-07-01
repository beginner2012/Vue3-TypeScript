import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/system',
  'user',
  () => import('@/views/main/system/user/user.vue')
)
