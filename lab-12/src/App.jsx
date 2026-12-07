import { useReducer, useState } from 'react'
import HistoryButtons from './components/HistoryButtons.jsx'
import OrderBoard from './components/OrderBoard.jsx'
import OrderComposer from './components/OrderComposer.jsx'
import OrderDetails from './components/OrderDetails.jsx'
import { loadOrders } from './data/orders.js'
import {
  createInitialState,
  queueReducer,
  selectOrder,
} from './model/queueReducer.js'
import { createHistory, withUndo } from './model/withUndo.js'
import { QueueContext, QueueDispatchContext } from './model/queueContext.js'

// Створюється один раз, під час імпорту: у кожному рендері App отримує той
// самий ред'юсер.
const undoableQueue = withUndo(queueReducer)

export default function App() {
  const [history, dispatch] = useReducer(undoableQueue, null, () =>
    createHistory(createInitialState(loadOrders())),
  )
  const queue = history.present
  // id замовлення, відкритого в «Деталях», або null. У історію не входить:
  // «Скасувати дію» не закриває й не відкриває «Деталі».
  const [openedId, setOpenedId] = useState(null)
  const openedOrder = selectOrder(queue, openedId)

  function handlePlace({ customerName, items }) {
    dispatch({
      type: 'order_placed',
      order: {
        id: crypto.randomUUID(),
        customer: { id: crypto.randomUUID(), name: customerName },
        items,
      },
    })
  }

  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0

  return (
    <QueueContext value={{ queue, canUndo, canRedo }}>
      <QueueDispatchContext value={dispatch}>
        <div className="app">
          <header className="app-header">
            <h1>Черга замовлень</h1>
            <p className="lead">
              Нове замовлення приймають у формі, а далі воно йде колонками зліва
              направо.
            </p>
          </header>
          <div className="workspace">
            <OrderComposer onPlace={handlePlace} />
            <main className="queue">
              <HistoryButtons
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={() => dispatch({ type: 'undo' })}
                onRedo={() => dispatch({ type: 'redo' })}
              />
              <OrderDetails
                order={openedOrder}
                onClose={() => setOpenedId(null)}
              />
              <OrderBoard onOpen={(order) => setOpenedId(order.id)} />
            </main>
          </div>
        </div>
      </QueueDispatchContext>
    </QueueContext>
  )
}
