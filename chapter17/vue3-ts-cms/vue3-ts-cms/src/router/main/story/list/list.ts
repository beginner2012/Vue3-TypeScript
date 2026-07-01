import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/story',
  'list',
  () => import('@/views/main/story/list/list.vue')
)
