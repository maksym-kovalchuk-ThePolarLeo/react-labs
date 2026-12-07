import HistoryButtons from './HistoryButtons.jsx'
import OrderDetails from './OrderDetails.jsx'
import OrderBoard from './OrderBoard.jsx'
import { useState } from 'react'

/**
 * §4.6. Частина сторінки з чергою: кнопки історії, «Деталі замовлення» й
 * дошка, усередині <main className="queue">. Зберігає id замовлення,
 * відкритого в «Деталях», і не отримує пропсів.
 */
export default function QueuePanel() {
  const [openedId, setOpenedId] = useState(null)

  // id замовлення, відкритого в «Деталях», або null. У історію не входить:
  // «Скасувати дію» не закриває й не відкриває «Деталі».
  return (
    <main className="queue">
      <HistoryButtons />
      <OrderDetails orderId={openedId} onClose={() => setOpenedId(null)} />
      <OrderBoard onOpen={(order) => setOpenedId(order.id)} />
    </main>
  )
}
