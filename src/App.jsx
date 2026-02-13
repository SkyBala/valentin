import './App.css'
import './three-scene.css'
import ValentineScene from './ValentineScene'

function App() {
  return (
    <div className="page">
      <div className="logo-bg">
        <span className="logo-main">Geeks</span>
        <span className="logo-sub">Pro</span>
      </div>

      <div className="overlay">
        <h1>Валентинка</h1>
        <p className="subtitle">
          Крышка открывается, сердечки вылетают из коробки…
        </p>
        <p className="hint">Поверни сцену мышкой или пальцем</p>
      </div>

      <div id="message" className="message">
        с любовью Geeks Pro
      </div>
      <div id="heart-rain" className="heart-rain" />

      <ValentineScene />
    </div>
  )
}

export default App
