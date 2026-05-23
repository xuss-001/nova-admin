import type { NDataTable } from 'naive-ui'
import { useDraggable } from 'vue-draggable-plus'

export function useTableDrag<T = unknown>(params: {
  tableRef: Ref<InstanceType<typeof NDataTable> | undefined>
  data: Ref<T[]>
  onRowDrag: (rows: T[]) => void
}) {
  const tableEl = computed(() => params.tableRef?.value?.$el as HTMLElement)
  const tableBodyRef = ref<HTMLElement | undefined>(undefined)
  const dragStartData = ref<T[]>([])

  const { start } = useDraggable(tableBodyRef, params.data, {
    immediate: false,
    animation: 150,
    handle: '.drag-handle',
    onStart: () => {
      dragStartData.value = [...params.data.value]
    },
    onEnd: (event) => {
      const { oldIndex, newIndex } = event
      if (oldIndex === undefined || newIndex === undefined)
        return
      const startIdx = Math.min(oldIndex, newIndex)
      const endIdx = Math.max(oldIndex, newIndex) - startIdx + 1
      const changedRows = dragStartData.value.splice(startIdx, endIdx)
      params.onRowDrag(changedRows)
    },
  })

  onMounted(async () => {
    while (!tableBodyRef.value) {
      tableBodyRef.value = tableEl.value?.querySelector('tbody') || undefined
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  })

  watchOnce(() => tableBodyRef.value, (el) => {
    el && start()
  })
}
