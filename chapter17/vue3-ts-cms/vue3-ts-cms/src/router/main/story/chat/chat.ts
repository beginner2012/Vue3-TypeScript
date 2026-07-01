import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/story',
  'chat',
  () => import('@/views/main/story/chat/chat.vue')
)
