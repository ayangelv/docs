---
title: Utilities Library
---

Utilities available under `docs/.vuepress/utils`:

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
} from '../.vuepress/utils'
```

Examples:

```ts
const run = debounce(() => console.log('debounced'), 300)
run()

const throttled = throttle(() => console.log('throttled'), 200)
throttled()

const merged = deepMerge({ a: 1, nest: { x: 1 } }, { b: 2, nest: { y: 2 } })

const id = uuid('user') // user_xxx
```
