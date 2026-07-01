import { createRouteConfig } from '@/utils/route-config'

export default createRouteConfig(
  '/main/product',
  'category',
  () => import('@/views/main/product/category/category.vue')
)
