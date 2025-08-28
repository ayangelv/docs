---
title: 工具函数库
---

在 `docs/.vuepress/utils` 下提供了一些常用工具函数：

```ts
import {
  debounce,
  throttle,
  deepClone,
  deepMerge,
  uuid,
  clamp,
  toCamelCase,
  toKebabCase,
  pick,
  omit,
  isDefined,
  sleep,
  formatDateISO,
} from '../../.vuepress/utils'
```

示例：

```ts
const run = debounce(() => console.log('debounced'), 300)
run()

const throttled = throttle(() => console.log('throttled'), 200)
throttled()

const merged = deepMerge({ a: 1, nest: { x: 1 } }, { b: 2, nest: { y: 2 } })

const id = uuid('user')
```
