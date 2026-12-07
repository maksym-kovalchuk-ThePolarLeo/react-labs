import OrderComposer from './components/OrderComposer.jsx'
import QueuePanel from './components/QueuePanel.jsx'
import StopList from './components/StopList.jsx'
import QueueProvider from './model/QueueProvider.jsx'
import StopListProvider from './model/StopListProvider.jsx'

export default function App() {
  return (
    <StopListProvider>
      <QueueProvider>
        <div className="app">
          <header className="app-header">
            <h1>Черга замовлень</h1>
            <p className="lead">
              Нове замовлення приймають у формі, а далі воно йде колонками зліва
              направо.
            </p>
            <StopList />
          </header>
          <div className="workspace">
            <OrderComposer />
            <QueuePanel />
          </div>
        </div>
      </QueueProvider>
    </StopListProvider>
  )
}
