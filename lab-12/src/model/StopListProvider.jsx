/**
 * §4.7. Провайдер стоп-листа: компонент, який зберігає стоп-лист у стані
 * й передає { stopped, toggle } через StopListContext компонентам,
 * отриманим як children. На початку стоп-лист порожній.
 *
 * Поки що кидає помилку. Вимоги — у тестах tests/StopList.test.jsx.
 */

import { useState } from 'react'
import { StopListContext } from './stopListContext.js'

export default function StopListProvider({ children }) {
  const [stopped, setStopped] = useState([])

  function toggle(name) {
    setStopped((prev) =>
      prev.includes(name)
        ? prev.filter((item) => item !== name)
        : [...prev, name],
    )
  }

  return (
    <StopListContext value={{ stopped, toggle }}>{children}</StopListContext>
  )
}
