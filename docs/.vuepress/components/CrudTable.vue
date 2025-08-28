<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import type { PropType } from 'vue'
import { debounce, deepClone, uuid } from '../utils/index'

export type ColumnDef<T> = {
  key: keyof T & string
  title: string
  width?: string | number
  render?: (value: any, row: T, rowIndex: number) => any
}

export interface Pagination {
  page: number
  pageSize: number
  total?: number
}

export interface FetchParams<F> {
  page: number
  pageSize: number
  filters: F
  search: string
}

export type Fetcher<T, F> = (params: FetchParams<F>) => Promise<{ items: T[]; total: number }>

const props = defineProps({
  title: { type: String, default: 'CRUD' },
  columns: { type: Array as PropType<ColumnDef<any>[]>, required: true },
  fetcher: { type: Function as PropType<Fetcher<any, any>>, required: true },
  defaultPageSize: { type: Number, default: 10 },
  filters: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
  searchable: { type: Boolean, default: true },
  rowKey: { type: String, default: 'id' },
})

const loading = ref(false)
const search = ref('')
const pagination = reactive<Pagination>({ page: 1, pageSize: props.defaultPageSize, total: 0 })
const tableData = ref<any[]>([])
const internalFilters = ref<Record<string, any>>(deepClone(props.filters))
const currentEditedRowId = ref<string | number | null>(null)
const editedRowDraft = ref<any>(null)

const hasFilters = computed(() => Object.keys(internalFilters.value || {}).length > 0)

async function load() {
  loading.value = true
  try {
    const { items, total } = await props.fetcher({
      page: pagination.page,
      pageSize: pagination.pageSize,
      filters: internalFilters.value,
      search: search.value.trim(),
    })
    tableData.value = items
    pagination.total = total
  } finally {
    loading.value = false
  }
}

const debouncedLoad = debounce(load, 300)

watch(
  () => [pagination.page, pagination.pageSize],
  () => load(),
)

watch(
  () => search.value,
  () => debouncedLoad(),
)

watch(
  () => internalFilters.value,
  () => {
    pagination.page = 1
    debouncedLoad()
  },
  { deep: true },
)

onMounted(load)

function startEdit(row: any) {
  currentEditedRowId.value = row[props.rowKey] ?? uuid('row')
  editedRowDraft.value = deepClone(row)
}

function cancelEdit() {
  currentEditedRowId.value = null
  editedRowDraft.value = null
}

async function saveEdit() {
  // this component is data-agnostic; emit the draft for parent to handle persistence
  if (currentEditedRowId.value == null) return
  emit('save', deepClone(editedRowDraft.value))
  cancelEdit()
  await load()
}

const emit = defineEmits<{
  (e: 'create'): void
  (e: 'save', row: any): void
  (e: 'delete', row: any): void
  (e: 'refresh'): void
}>()

function createItem() {
  emit('create')
}

function deleteItem(row: any) {
  emit('delete', row)
  load()
}

function refresh() {
  emit('refresh')
  load()
}
</script>

<template>
  <div class="crud">
    <div class="crud__header">
      <h3 class="crud__title">{{ title }}</h3>
      <div class="crud__actions">
        <button class="btn" type="button" @click="createItem">New</button>
        <button class="btn" type="button" @click="refresh">Refresh</button>
        <input
          v-if="searchable"
          v-model="search"
          class="crud__search"
          type="search"
          placeholder="Search..."
        />
      </div>
    </div>

    <div v-if="hasFilters" class="crud__filters">
      <slot name="filters" :filters="internalFilters" />
    </div>

    <div class="crud__table-wrapper">
      <table class="crud__table">
        <colgroup>
          <col v-for="col in columns" :key="col.key" :style="{ width: col.width as any }" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.key">{{ col.title }}</th>
            <th style="width: 160px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length + 1" class="center">Loading...</td>
          </tr>
          <tr v-else-if="!tableData.length">
            <td :colspan="columns.length + 1" class="center">No data</td>
          </tr>
          <tr v-else v-for="(row, rowIndex) in tableData" :key="(row as any)[rowKey] ?? rowIndex">
            <template v-if="currentEditedRowId === ((row as any)[rowKey] ?? rowIndex)">
              <td v-for="col in columns" :key="col.key">
                <slot :name="`edit:${col.key}`" :row="editedRowDraft" :value="editedRowDraft[col.key]">
                  <input v-model="editedRowDraft[col.key]" class="input" />
                </slot>
              </td>
              <td class="row-actions">
                <button class="btn btn--primary" type="button" @click="saveEdit">Save</button>
                <button class="btn" type="button" @click="cancelEdit">Cancel</button>
              </td>
            </template>
            <template v-else>
              <td v-for="col in columns" :key="col.key">
                <slot :name="`cell:${col.key}`" :row="row" :value="row[col.key]">
                  {{ col.render ? col.render(row[col.key], row, rowIndex) : row[col.key] }}
                </slot>
              </td>
              <td class="row-actions">
                <button class="btn btn--primary" type="button" @click="startEdit(row)">Edit</button>
                <button class="btn btn--danger" type="button" @click="deleteItem(row)">Delete</button>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="crud__pagination" v-if="(pagination.total ?? 0) > 0">
      <div class="page-size">
        <label>Page size:</label>
        <select v-model.number="pagination.pageSize">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>
      <div class="pager">
        <button class="btn" type="button" :disabled="pagination.page === 1" @click="pagination.page = 1">«</button>
        <button class="btn" type="button" :disabled="pagination.page === 1" @click="pagination.page--">‹</button>
        <span>Page {{ pagination.page }} / {{ Math.max(1, Math.ceil((pagination.total ?? 0) / pagination.pageSize)) }}</span>
        <button
          class="btn"
          type="button"
          :disabled="pagination.page >= Math.ceil((pagination.total ?? 0) / pagination.pageSize)"
          @click="pagination.page++"
        >
          ›
        </button>
        <button
          class="btn"
          type="button"
          :disabled="pagination.page >= Math.ceil((pagination.total ?? 0) / pagination.pageSize)"
          @click="pagination.page = Math.ceil((pagination.total ?? 0) / pagination.pageSize)"
        >
          »
        </button>
      </div>
    </div>
  </div>
  
</template>

<style scoped>
.crud {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.crud__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.crud__title { margin: 0; font-size: 18px; }
.crud__actions { display: flex; gap: 8px; align-items: center; }
.crud__search { padding: 6px 8px; }
.crud__filters { padding: 8px; background: var(--c-bg-soft); border-radius: 6px; }
.crud__table { width: 100%; border-collapse: collapse; }
.crud__table th, .crud__table td { border-bottom: 1px solid var(--c-border); padding: 8px; text-align: left; vertical-align: middle; }
.center { text-align: center; color: var(--c-text-light); }
.row-actions { display: flex; gap: 8px; }
.btn { padding: 6px 10px; border: 1px solid var(--c-border); background: var(--c-bg); cursor: pointer; border-radius: 4px; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn--primary { background: var(--c-brand); color: white; border-color: var(--c-brand); }
.btn--danger { background: #e23; color: white; border-color: #e23; }
.input { padding: 6px 8px; width: 100%; }
.crud__pagination { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.page-size { display: flex; align-items: center; gap: 6px; }
.pager { display: flex; align-items: center; gap: 6px; }
</style>

