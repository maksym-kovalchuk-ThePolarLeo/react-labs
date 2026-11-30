/**
 * Ред'юсер черги замовлень.
 *
 * Стан: { orders: [...] }. Кожне замовлення — як у src/data/orders.js:
 *   { id, number, status, customer: { id, name }, items: [...] }
 * status — колонка на дошці: 'new' («Нові»), 'brewing' («Готуються»),
 * 'ready' («Готові») або 'served' («Видані»).
 *
 * Дії — події на сторінці:
 *   { type: 'order_placed', order: { id, customer: { id, name }, items } }
 *       бариста надіслав нове замовлення з форми. Номер і статус 'new'
 *       дає ред'юсер, кожен напій отримує done: false. id замовлення й
 *       гостя створює обробник події.
 *   { type: 'item_toggled', orderId, itemId }
 *       бариста відмітив напій готовим або зняв позначку
 *   { type: 'order_advanced', orderId }
 *       бариста натиснув «Почати», «Готово» чи «Видати»: замовлення
 *       переходить у наступну колонку
 *   { type: 'order_cancelled', orderId }
 *       бариста натиснув «Скасувати замовлення»
 *   { type: 'customer_renamed', customerId, name }
 *       бариста виправив ім'я гостя в «Деталях»
 *
 * Компоненти й тести читають стан лише через selectColumn і selectOrder
 * унизу файлу.
 */

const nextStatus = { new: 'brewing', brewing: 'ready', ready: 'served' }

/** Початковий стан черги з вкладених замовлень, як їх повертає loadOrders(). */
export function createInitialState(initialOrders) {
  let lastNumber = Math.max(...initialOrders.map((order) => order.number), 0)

  let orders = { byId: {}, ids: [] }
  let customers = { byId: {}, ids: [] }

  for (let order of initialOrders) {
    orders.byId[order.id] = {
      id: order.id,
      number: order.number,
      status: order.status,
      customerId: order.customer.id,
      items: order.items,
    }
    orders.ids.push(order.id)

    if (customers.byId[order.customer.id] === undefined) {
      customers.byId[order.customer.id] = order.customer
      customers.ids.push(order.customer.id)
    }
  }

  return { orders, customers, lastNumber }
}

export function queueReducer(state, action) {
  switch (action.type) {
    case 'order_placed': {
      const { customer } = action.order
      const nextNumber = state.lastNumber + 1
      const order = {
        id: action.order.id,
        number: nextNumber,
        status: 'new',
        customerId: customer.id,
        items: action.order.items.map((item) => ({ ...item, done: false })),
      }
      const customers =
        state.customers.byId[customer.id] === undefined
          ? {
              byId: { ...state.customers.byId, [customer.id]: customer },
              ids: [...state.customers.ids, customer.id],
            }
          : state.customers

      return {
        ...state,
        orders: {
          byId: { ...state.orders.byId, [order.id]: order },
          ids: [...state.orders.ids, order.id],
        },
        customers,
        lastNumber: nextNumber,
      }
    }
    case 'item_toggled': {
      const order = state.orders.byId[action.orderId]
      const updatedOrder = {
        ...order,
        items: order.items.map((item) =>
          item.id === action.itemId ? { ...item, done: !item.done } : item,
        ),
      }
      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [action.orderId]: updatedOrder },
        },
      }
    }
    case 'order_advanced': {
      const order = state.orders.byId[action.orderId]
      const updatedOrder = {
        ...order,
        status: nextStatus[order.status],
      }
      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [action.orderId]: updatedOrder },
        },
      }
    }
    case 'order_cancelled': {
      return {
        ...state,
        orders: {
          byId: Object.fromEntries(
            Object.entries(state.orders.byId).filter(
              ([id]) => id !== action.orderId,
            ),
          ),
          ids: state.orders.ids.filter((id) => id !== action.orderId),
        },
      }
    }
    case 'customer_renamed': {
      const customer = state.customers.byId[action.customerId]
      return {
        ...state,
        customers: {
          ...state.customers,
          byId: {
            ...state.customers.byId,
            [action.customerId]: { ...customer, name: action.name },
          },
        },
      }
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

/**
 * Замовлення однієї колонки (status) у порядку надходження, кожне разом із
 * гостем і напоями.
 */
export function selectColumn(state, status) {
  let orders = state.orders.ids.filter(
    (ids) => state.orders.byId[ids].status === status,
  )
  return orders.map((ids) => selectOrder(state, ids))
}

/** Замовлення за id разом із гостем і напоями; undefined, якщо його немає. */
export function selectOrder(state, id) {
  let order = state.orders.byId[id]
  if (order) {
    return {
      ...order,
      customer: state.customers.byId[order.customerId],
    }
  }
}
