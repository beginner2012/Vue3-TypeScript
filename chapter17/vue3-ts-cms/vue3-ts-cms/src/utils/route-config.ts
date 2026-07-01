import type { RouteRecordRaw } from 'vue-router'

export function createRouteConfig(
  parentPath: string,
  name: string,
  importFn: () => Promise<any>
): RouteRecordRaw {
  return {
    path: `${parentPath}/${name}`,
    name,
    component: importFn,
    children: []
  }
}
