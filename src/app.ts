import { XMLFile } from './xml_file';

export class App {
  private container: HTMLElement | null;
  private xmlFile: XMLFile | null = null;

  constructor() {
    this.container = document.getElementById('app');
  }

  init(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="container">
        <header class="header">
          <h1>Testeur de XMLFile</h1>
          <p>Chargez et testez la sérialisation de fichiers XML de microprocesseurs Stormworks</p>
        </header>
        <main class="main">
          <div class="upload-section">
            <h2>1. Charger un fichier XML</h2>
            <input type="file" id="fileInput" accept=".xml" />
            <div id="fileStatus" class="status"></div>
          </div>

          <div class="content-section">
            <h2>2. Contenu chargé</h2>
            <div id="contentDisplay" class="content-display">
              <em>Aucun fichier chargé</em>
            </div>
          </div>

          <div class="icon-section">
            <h2>3. Icône du microprocesseur</h2>
            <div id="iconDisplay" class="icon-display">
              <em>Aucune icône à afficher</em>
            </div>
          </div>

          <div class="serialize-section">
            <h2>4. Sérialisation</h2>
            <button class="btn btn-primary" id="serializeBtn" disabled>
              Sérialiser en XML
            </button>
            <button class="btn btn-secondary" id="downloadBtn" disabled>
              Télécharger XML
            </button>
            <div id="serializeOutput" class="output"></div>
          </div>
        </main>
      </div>
    `;

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    const serializeBtn = document.getElementById('serializeBtn') as HTMLButtonElement;
    const downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement;

    if (fileInput) {
      fileInput.addEventListener('change', (e) => this.handleFileLoad(e));
    }

    if (serializeBtn) {
      serializeBtn.addEventListener('click', () => this.handleSerialize());
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => this.handleDownload());
    }
  }

  private handleFileLoad(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      this.loadXML(content, file.name);
    };
    reader.onerror = () => {
      this.showStatus('Erreur lors de la lecture du fichier', 'error');
    };
    reader.readAsText(file);
  }

  private loadXML(content: string, fileName: string): void {
    try {
      this.xmlFile = new XMLFile(content);
      this.showStatus(`✓ Fichier "${fileName}" chargé avec succès`, 'success');
      this.displayContent();
      this.displayIcon();
      
      // Enable serialize button
      const serializeBtn = document.getElementById('serializeBtn') as HTMLButtonElement;
      if (serializeBtn) {
        serializeBtn.disabled = false;
      }
    } catch (error) {
      this.showStatus(`✗ Erreur: ${(error as Error).message}`, 'error');
      this.xmlFile = null;
    }
  }

  private displayContent(): void {
    const contentDisplay = document.getElementById('contentDisplay');
    if (!contentDisplay || !this.xmlFile) return;

    const micro = this.xmlFile.Microprocessor;
    if (!micro) {
      contentDisplay.innerHTML = '<em>Erreur de chargement</em>';
      return;
    }

    contentDisplay.innerHTML = `
      <div class="info-grid">
        <div class="info-item">
          <strong>Nom:</strong> ${micro.name || '(vide)'}
        </div>
        <div class="info-item">
          <strong>Description:</strong> ${micro.description || '(vide)'}
        </div>
        <div class="info-item">
          <strong>Dimensions:</strong> ${micro.width}x${micro.length}
        </div>
        <div class="info-item">
          <strong>ID Counter:</strong> ${micro.id_counter}
        </div>
        <div class="info-item">
          <strong>ID Counter Nodes:</strong> ${micro.id_counter_nodes}
        </div>
        <div class="info-item">
          <strong>Nodes:</strong> ${Object.keys(micro.nodes).length}
        </div>
        <div class="info-item">
          <strong>Components:</strong> ${Object.keys(micro.group.components).length}
        </div>
        <div class="info-item">
          <strong>Component States:</strong> ${Object.keys(micro.group.components_states).length}
        </div>
      </div>
    `;
  }

  private displayIcon(): void {
    const iconDisplay = document.getElementById('iconDisplay');
    if (!iconDisplay || !this.xmlFile) return;

    const micro = this.xmlFile.Microprocessor;
    if (!micro) return;

    try {
      const svgContent = micro.icon.toSvg();
      iconDisplay.innerHTML = `
        <div class="icon-container">
          ${svgContent}
        </div>
        <p class="icon-info">Icône 16x16 pixels</p>
      `;
    } catch (error) {
      iconDisplay.innerHTML = `<em>Erreur d'affichage de l'icône: ${(error as Error).message}</em>`;
    }
  }

  private handleSerialize(): void {
    if (!this.xmlFile) return;

    try {
      const xmlOutput = this.xmlFile.save_XML();
      const outputDiv = document.getElementById('serializeOutput');
      
      if (outputDiv) {
        // Format XML for display
        const formattedXml = this.formatXML(xmlOutput);
        outputDiv.innerHTML = `
          <div class="success-message">✓ Sérialisation réussie</div>
          <pre><code>${this.escapeHtml(formattedXml)}</code></pre>
        `;
      }

      // Enable download button
      const downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement;
      if (downloadBtn) {
        downloadBtn.disabled = false;
      }
    } catch (error) {
      const outputDiv = document.getElementById('serializeOutput');
      if (outputDiv) {
        outputDiv.innerHTML = `
          <div class="error-message">✗ Erreur: ${(error as Error).message}</div>
        `;
        console.error('Erreur de sérialisation:', error);
      }
    }
  }

  private handleDownload(): void {
    if (!this.xmlFile) return;

    try {
      const xmlOutput = this.xmlFile.save_XML();
      const blob = new Blob([xmlOutput], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'microprocessor_output.xml';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.showStatus('✓ Fichier téléchargé', 'success');
    } catch (error) {
      this.showStatus(`✗ Erreur de téléchargement: ${(error as Error).message}`, 'error');
    }
  }

  private showStatus(message: string, type: 'success' | 'error'): void {
    const statusDiv = document.getElementById('fileStatus');
    if (statusDiv) {
      statusDiv.textContent = message;
      statusDiv.className = `status ${type}`;
    }
  }

  private formatXML(xml: string): string {
    // Simple XML formatter
    let formatted = '';
    let indent = 0;
    const tab = '  ';
    
    xml.split(/>\s*</).forEach(node => {
      // Decrease indent before closing tags
      if (node.match(/^\/\w/)) {
        indent = Math.max(0, indent - 1);
      }
      
      // Ensure indent is never negative
      const currentIndent = Math.max(0, indent);
      formatted += tab.repeat(currentIndent) + '<' + node + '>\n';
      
      // Increase indent after opening tags (but not self-closing)
      if (node.match(/^<?\w[^>]*[^\/]$/) && !node.match(/^\/\w/)) {
        indent++;
      }
    });
    
    return formatted.substring(1, formatted.length - 2);
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
