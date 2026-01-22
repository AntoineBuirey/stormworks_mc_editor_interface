export class App {
  private container: HTMLElement | null

  constructor() {
    this.container = document.getElementById('app')
  }

  init(): void {
    if (!this.container) return

    this.container.innerHTML = `
      <div class="container">
        <header class="header">
          <h1>Bienvenue</h1>
        </header>
        <main class="main">
          <p>Application web avec TypeScript et SCSS</p>
          <button class="btn btn-primary" id="testBtn">Cliquez-moi</button>
        </main>
      </div>
    `

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    const btn = document.getElementById('testBtn')
    if (btn) {
      btn.addEventListener('click', () => {
        alert('Bouton cliqué!')
      })
    }
  }
}
