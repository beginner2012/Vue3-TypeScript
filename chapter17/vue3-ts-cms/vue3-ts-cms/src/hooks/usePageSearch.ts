import { ref } from 'vue'
import PageContent from '@/components/page-content'

export function usePageSearch() {
  const pageContentRef = ref<InstanceType<typeof PageContent>>()

  const handleResetClick = () => {
    pageContentRef.value?.getPageData()
  }

  const handleQueryClick = (formData: any) => {
    pageContentRef.value?.getPageData(formData)
  }

  return {
    pageContentRef,
    handleResetClick,
    handleQueryClick
  }
}
