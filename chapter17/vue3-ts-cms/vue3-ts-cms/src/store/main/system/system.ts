import { Module } from 'vuex'
import { IRootState } from '@/store/types'
import { ISystemState } from './types'

import {
  getPageListData,
  deletePageData,
  createPageData,
  editPageData
} from '@/service/main/system/system'

const pageNames = ['users', 'role', 'goods', 'menu'] as const

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function buildInitialState(): ISystemState {
  const state: Record<string, any> = {}
  for (const name of pageNames) {
    state[`${name}List`] = []
    state[`${name}Count`] = 0
  }
  return state as ISystemState
}

function buildMutations() {
  const mutations: Record<string, (state: ISystemState, payload: any) => void> =
    {}
  for (const name of pageNames) {
    mutations[`change${capitalize(name)}List`] = (
      state: ISystemState,
      list: any[]
    ) => {
      ;(state as any)[`${name}List`] = list
    }
    mutations[`change${capitalize(name)}Count`] = (
      state: ISystemState,
      count: number
    ) => {
      ;(state as any)[`${name}Count`] = count
    }
  }
  return mutations
}

const DEFAULT_QUERY_INFO = { offset: 0, size: 10 }

function refreshPageList(
  dispatch: any,
  pageName: string,
  queryInfo = DEFAULT_QUERY_INFO
) {
  dispatch('getPageListAction', { pageName, queryInfo })
}

const systemModule: Module<ISystemState, IRootState> = {
  namespaced: true,
  state: buildInitialState,
  mutations: buildMutations(),
  getters: {
    pageListData(state) {
      return (pageName: string) => {
        return (state as any)[`${pageName}List`]
      }
    },
    pageListCount(state) {
      return (pageName: string) => {
        return (state as any)[`${pageName}Count`]
      }
    }
  },
  actions: {
    async getPageListAction({ commit }, payload: any) {
      const pageName = payload.pageName
      const pageUrl = `/${pageName}/list`

      const pageResult = await getPageListData(pageUrl, payload.queryInfo)

      const { list, totalCount } = pageResult.data
      const changePageName = capitalize(pageName)
      commit(`change${changePageName}List`, list)
      commit(`change${changePageName}Count`, totalCount)
    },

    async deletePageDataAction({ dispatch }, payload: any) {
      const { pageName, id } = payload
      const pageUrl = `/${pageName}/${id}`
      await deletePageData(pageUrl)
      refreshPageList(dispatch, pageName)
    },

    async createPageDataAction({ dispatch }, payload: any) {
      const { pageName, newData } = payload
      const pageUrl = `/${pageName}`
      await createPageData(pageUrl, newData)
      refreshPageList(dispatch, pageName)
    },

    async editPageDataAction({ dispatch }, payload: any) {
      const { pageName, editData, id } = payload
      const pageUrl = `/${pageName}/${id}`
      await editPageData(pageUrl, editData)
      refreshPageList(dispatch, pageName)
    }
  }
}

export default systemModule
