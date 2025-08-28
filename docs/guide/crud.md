---
title: Reusable CRUD Component
---

Use the `<CrudTable />` component to quickly build CRUD tables.

Basic usage:

```vue
<template>
  <CrudTable
    title="Users"
    :columns="columns"
    :fetcher="fetchUsers"
    row-key="id"
    @create="onCreate"
    @save="onSave"
    @delete="onDelete"
  />
</template>

<script setup lang="ts">
import CrudTable from '../.vuepress/components/CrudTable.vue'

interface User {
  id: number
  name: string
  email: string
}

const columns = [
  { key: 'id', title: 'ID', width: 80 },
  { key: 'name', title: 'Name' },
  { key: 'email', title: 'Email' },
]

async function fetchUsers({ page, pageSize, search }) {
  const all = Array.from({ length: 123 }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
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
  alert('Create clicked')
}
function onSave(row: User) {
  alert('Save ' + JSON.stringify(row))
}
function onDelete(row: User) {
  alert('Delete ' + row.id)
}
</script>
```

Slots:

- `filters`: provide custom filters UI. Receives `{ filters }`.
- `cell:<key>`: customize cell rendering.
- `edit:<key>`: customize edit control for a cell.

Props:

- `columns`: array of `{ key, title, width?, render? }`.
- `fetcher`: `(params) => Promise<{ items, total }>`.
- `defaultPageSize`: number, default 10.
- `filters`: initial filters object.
- `rowKey`: unique key field, default `id`.
