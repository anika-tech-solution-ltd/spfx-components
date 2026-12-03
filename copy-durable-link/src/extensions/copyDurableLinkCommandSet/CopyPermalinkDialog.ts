import { BaseDialog, IDialogConfiguration } from '@microsoft/sp-dialog';

const LOG_SOURCE: string = 'CopyPermalinkDialog';

export class CopyPermalinkDialog extends BaseDialog {
  public redirectUrl: string = '';
  public fileName: string = '';
  public docId: string = '';
  public iconUrl: string = '';

  public render(): void {
    this.domElement.innerHTML = '';

    const container = document.createElement('div');
    container.style.cssText = [
      'padding:28px 32px 24px',
      'min-width:480px',
      'max-width:580px',
      'font-family:"Segoe UI",sans-serif',
      'box-sizing:border-box'
    ].join(';');

    // ── Title ──────────────────────────────────────────────────────────────
    const title = document.createElement('h2');
    title.textContent = 'Permanent Document Link';
    title.style.cssText = [
      'margin:0 0 16px 0',
      'font-size:20px',
      'font-weight:600',
      'color:#323130'
    ].join(';');
    container.appendChild(title);

    // ── File info row: icon + name + docId ─────────────────────────────────
    const fileInfoRow = document.createElement('div');
    fileInfoRow.style.cssText = [
      'display:flex',
      'align-items:center',
      'gap:12px',
      'background:#f3f2f1',
      'border:1px solid #edebe9',
      'border-radius:4px',
      'padding:12px 14px',
      'margin-bottom:16px'
    ].join(';');

    const iconImg = document.createElement('img');
    iconImg.src = this.iconUrl;
    iconImg.alt = '';
    iconImg.style.cssText = 'width:32px;height:32px;flex-shrink:0;image-rendering:auto;';
    iconImg.onerror = (): void => {
      iconImg.src = iconImg.src.replace(/ic\w+\.gif$/, 'icgen.gif');
      iconImg.onerror = null;
    };
    fileInfoRow.appendChild(iconImg);

    const fileTextBlock = document.createElement('div');
    fileTextBlock.style.cssText = 'display:flex;flex-direction:column;gap:2px;min-width:0;';

    const fileNameEl = document.createElement('span');
    fileNameEl.textContent = this.fileName;
    fileNameEl.style.cssText = [
      'font-size:14px',
      'font-weight:600',
      'color:#323130',
      'white-space:nowrap',
      'overflow:hidden',
      'text-overflow:ellipsis'
    ].join(';');

    const docIdEl = document.createElement('span');
    docIdEl.textContent = `Document ID: ${this.docId}`;
    docIdEl.style.cssText = [
      'font-size:12px',
      'color:#605e5c',
      'font-family:"Segoe UI Mono","Cascadia Code",monospace'
    ].join(';');

    fileTextBlock.appendChild(fileNameEl);
    fileTextBlock.appendChild(docIdEl);
    fileInfoRow.appendChild(fileTextBlock);
    container.appendChild(fileInfoRow);

    // ── Divider ────────────────────────────────────────────────────────────
    const divider = document.createElement('hr');
    divider.style.cssText = 'border:none;border-top:1px solid #edebe9;margin:0 0 16px 0;';
    container.appendChild(divider);

    // ── Description ────────────────────────────────────────────────────────
    const description = document.createElement('p');
    description.style.cssText = [
      'margin:0 0 16px 0',
      'font-size:14px',
      'color:#323130',
      'line-height:1.6'
    ].join(';');
    description.innerHTML =
      '<strong>This is a durable permanent link.</strong> It remains valid even if the file ' +
      'is moved or renamed within the site collection, unlike standard sharing links which ' +
      'break when documents are relocated.';
    container.appendChild(description);

    // ── URL label ──────────────────────────────────────────────────────────
    const urlLabel = document.createElement('label');
    urlLabel.textContent = 'Permanent URL';
    urlLabel.style.cssText = [
      'display:block',
      'font-size:12px',
      'font-weight:600',
      'color:#323130',
      'margin-bottom:6px',
      'text-transform:uppercase',
      'letter-spacing:0.04em'
    ].join(';');
    container.appendChild(urlLabel);

    // ── URL input ──────────────────────────────────────────────────────────
    const urlInput = document.createElement('input');
    urlInput.type = 'text';
    urlInput.readOnly = true;
    urlInput.value = this.redirectUrl;
    urlInput.style.cssText = [
      'width:100%',
      'box-sizing:border-box',
      'padding:8px 12px',
      'border:1px solid #8a8886',
      'border-radius:2px',
      'font-size:12px',
      'color:#323130',
      'background:#f3f2f1',
      'margin-bottom:24px',
      'font-family:"Segoe UI Mono","Cascadia Code",monospace',
      'cursor:text'
    ].join(';');
    urlInput.addEventListener('focus', () => urlInput.select());
    container.appendChild(urlInput);

    // ── Button row ─────────────────────────────────────────────────────────
    const buttonRow = document.createElement('div');
    buttonRow.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;align-items:center;';

    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Copy to Clipboard';
    copyBtn.style.cssText = [
      'padding:8px 20px',
      'background:#0078d4',
      'color:#fff',
      'border:none',
      'border-radius:2px',
      'font-size:14px',
      'font-family:"Segoe UI",sans-serif',
      'font-weight:600',
      'cursor:pointer',
      'transition:background 0.15s ease'
    ].join(';');

    copyBtn.addEventListener('mouseenter', () => {
      copyBtn.style.background = '#106ebe';
    });
    copyBtn.addEventListener('mouseleave', () => {
      if (copyBtn.textContent === 'Copy to Clipboard') {
        copyBtn.style.background = '#0078d4';
      }
    });

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(this.redirectUrl)
        .then(() => {
          console.log(`[${LOG_SOURCE}] Link copied successfully: ${this.redirectUrl}`);
          copyBtn.textContent = '✓ Copied!';
          copyBtn.style.background = '#107c10';
          setTimeout(() => this.close(), 1500);
        })
        .catch((err) => {
          console.error(`[${LOG_SOURCE}] Clipboard write failed:`, err);
          copyBtn.textContent = 'Failed — try again';
          copyBtn.style.background = '#a4262c';
          setTimeout(() => {
            copyBtn.textContent = 'Copy to Clipboard';
            copyBtn.style.background = '#0078d4';
          }, 2000);
        });
    });

    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = [
      'padding:8px 20px',
      'background:#fff',
      'color:#323130',
      'border:1px solid #8a8886',
      'border-radius:2px',
      'font-size:14px',
      'font-family:"Segoe UI",sans-serif',
      'cursor:pointer',
      'transition:background 0.15s ease'
    ].join(';');
    closeBtn.addEventListener('mouseenter', () => {
      closeBtn.style.background = '#f3f2f1';
    });
    closeBtn.addEventListener('mouseleave', () => {
      closeBtn.style.background = '#fff';
    });
    closeBtn.addEventListener('click', () => this.close());

    buttonRow.appendChild(copyBtn);
    buttonRow.appendChild(closeBtn);
    container.appendChild(buttonRow);

    this.domElement.appendChild(container);
  }

  public getConfig(): IDialogConfiguration {
    return { isBlocking: false };
  }
}
