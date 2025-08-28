---
title: 通用 CRUD 组件
---

使用 `<CrudTable />` 快速构建增删改查表格。

基础用法：

```vue
<template>
  <CrudTable
    title="用户"
    :columns="columns"
    :fetcher="fetchUsers"
    row-key="id"
    @create="onCreate"
    @save="onSave"
    @delete="onDelete"
  />
</template>

<script setup lang="ts">
import CrudTable from '../../.vuepress/components/CrudTable.vue'

interface User {
  id: number
  name: string
  email: string
}

const columns = [
  { key: 'id', title: 'ID', width: 80 },
  { key: 'name', title: '姓名' },
  { key: 'email', title: '邮箱' },
]

async function fetchUsers({ page, pageSize, search }) {
  const all = Array.from({ length: 123 }, (_, i) => ({
    id: i + 1,
    name: `用户${i + 1}`,
    email: `user${i + 1}@ex.com`,
  }))
  const filtered = all.filter(
    (u) => !search || u.name.toLowerCase().includes(search.toLowerCase()),
  )
  const start = (page - 1) * pageSize
  const items = filtered.slice(start, start + pageSize)
  return { items, total: filtered.length }
}

function onCreate() {
  alert('创建')
}
function onSave(row: User) {
  alert('保存 ' + JSON.stringify(row))
}
function onDelete(row: User) {
  alert('删除 ' + row.id)
}
</script>
```

插槽：

- `filters`：自定义筛选区域，接收 `{ filters }`。
- `cell:<key>`：自定义单元格渲染。
- `edit:<key>`：自定义编辑控件。

属性：

- `columns`：列定义 `{ key, title, width?, render? }`。
- `fetcher`：`(params) => Promise<{ items, total }>`。
- `defaultPageSize`：每页数量，默认 10。
- `filters`：初始筛选对象。
- `rowKey`：唯一键字段，默认 `id`。
