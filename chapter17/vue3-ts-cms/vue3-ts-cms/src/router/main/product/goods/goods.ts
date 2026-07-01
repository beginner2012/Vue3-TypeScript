import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/product',
  'goods',
  () => import('@/views/main/product/goods/goods.vue')
)
