import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/system',
  'department',
  () => import('@/views/main/system/department/department.vue')
)
