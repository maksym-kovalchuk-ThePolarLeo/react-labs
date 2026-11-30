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

const undoableQueueReducer = withUndo(queueReducer)

export default function App() {
  const [history, dispatch] = useReducer(undoableQueueReducer, null, () =>
    createHistory(createInitialState(loadOrders())),
  )
  const queue = history.present
  // Замовлення, відкрите в «Деталях», або null.
  const [openedOrderId, setOpenedOrderId] = useState(null)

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

  return (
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
            canUndo={history.past.length > 0}
            canRedo={history.future.length > 0}
            onUndo={() => dispatch({ type: 'undo' })}
            onRedo={() => dispatch({ type: 'redo' })}
          />
          <OrderDetails
            order={selectOrder(queue, openedOrderId)}
            dispatch={dispatch}
            onClose={() => setOpenedOrderId(null)}
          />
          <OrderBoard
            queue={queue}
            dispatch={dispatch}
            onOpen={(order) => setOpenedOrderId(order.id)}
          />
        </main>
      </div>
    </div>
  )
}
