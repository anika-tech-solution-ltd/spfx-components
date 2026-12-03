import { Log } from '@microsoft/sp-core-library';
import {
  BaseListViewCommandSet,
  type Command,
  type IListViewCommandSetExecuteEventParameters,
  type ListViewStateChangedEventArgs
} from '@microsoft/sp-listview-extensibility';
import { CopyPermalinkDialog } from './CopyPermalinkDialog';

export interface ICopyDurableLinkCommandSetProperties {}

const LOG_SOURCE: string = 'CopyDurableLinkCommandSet';

export default class CopyDurableLinkCommandSet extends BaseListViewCommandSet<ICopyDurableLinkCommandSetProperties> {

  private _dialogOpen: boolean = false;

  public onInit(): Promise<void> {
    Log.info(LOG_SOURCE, 'Initialized CopyDurableLinkCommandSet');

    const copyLinkCommand: Command = this.tryGetCommand('COMMAND_COPY_PERMALINK');
    copyLinkCommand.visible = false;

    this.context.listView.listViewStateChangedEvent.add(this, this._onListViewStateChanged);

    return Promise.resolve();
  }

  public onExecute(event: IListViewCommandSetExecuteEventParameters): void {
    if (event.itemId === 'COMMAND_COPY_PERMALINK') {
      if (this._dialogOpen) return;

      const row = this.context.listView.selectedRows?.[0];
      if (!row) return;

      const itemId = row.getValueByName('ID') as string;
      const listId = this.context.pageContext.list?.id.toString();
      const siteUrl = this.context.pageContext.site.absoluteUrl;
      const webUrl = this.context.pageContext.web.absoluteUrl;

      const restUrl = `${webUrl}/_api/web/lists('${listId}')/items(${itemId})?$select=OData__dlc_DocId,FileLeafRef`;

      fetch(restUrl, {
        headers: {
          'Accept': 'application/json;odata=nometadata'
        },
        credentials: 'same-origin'
      })
        .then(res => res.json())
        .then((data) => {
          const docId: string = data.OData__dlc_DocId;
          const fileName: string = data.FileLeafRef ?? '';

          if (!docId) {
            console.log(`[CopyDurableLink] DocId is missing. The "Document ID Service" site feature must be activated on this site collection.`);
            this._showToast('Document ID not available — feature not activated');
            return;
          }

          const ext = fileName.includes('.')
            ? fileName.split('.').pop()?.toLowerCase() ?? 'generic'
            : 'generic';
          const iconUrl = `${webUrl}/_layouts/15/images/ic${ext}.gif`;

          const redirectUrl = `${siteUrl}/_layouts/15/DocIdRedir.aspx?ID=${docId}`;

          const dialog = new CopyPermalinkDialog();
          dialog.redirectUrl = redirectUrl;
          dialog.fileName = fileName;
          dialog.docId = docId;
          dialog.iconUrl = iconUrl;

          this._dialogOpen = true;
          dialog.show()
            .then(() => { this._dialogOpen = false; })
            .catch((err) => { Log.error(LOG_SOURCE, err); this._dialogOpen = false; });
        })
        .catch((err) => {
          Log.error(LOG_SOURCE, err);
          console.log(`[CopyDurableLink] REST call failed:`, err);
          this._showToast('Failed to retrieve document ID');
        });
    }
  }

  private _onListViewStateChanged = (args: ListViewStateChangedEventArgs): void => {
    Log.info(LOG_SOURCE, 'List view state changed');

    const copyLinkCommand: Command = this.tryGetCommand('COMMAND_COPY_PERMALINK');
    if (copyLinkCommand) {
      const selectedRows = this.context.listView.selectedRows;
      const isSingleDocumentSelected =
        selectedRows?.length === 1 &&
        selectedRows[0].getValueByName('FSObjType') === '0'; // 0 = file, 1 = folder

      copyLinkCommand.visible = isSingleDocumentSelected ?? false;
    }

    this.raiseOnChange();
  }

  private _showToast(message: string): void {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = [
      'position:fixed',
      'bottom:24px',
      'left:50%',
      'transform:translateX(-50%)',
      'background:#323130',
      'color:#fff',
      'padding:8px 16px',
      'border-radius:4px',
      'font-size:14px',
      'font-family:"Segoe UI",sans-serif',
      'z-index:999999',
      'pointer-events:none',
      'transition:opacity 0.3s ease'
    ].join(';');

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  }
}
