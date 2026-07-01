import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/system',
  'role',
  () => import('@/views/main/system/role/role.vue')
)
