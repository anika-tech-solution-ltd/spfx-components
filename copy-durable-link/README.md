# spfx-copy-durable-link

## Summary

A SharePoint Framework (SPFx) List View Command Set extension that adds a **"Copy Permanent Link"** command to SharePoint document libraries. It leverages the SharePoint **Document ID Service** to generate a stable, durable URL (`DocIdRedir.aspx?ID=...`) that remains valid even if the file is moved or renamed within the site collection.

> **Prerequisite:** The **Document ID Service** site collection feature must be activated before using this extension.

![Screenshot of the Copy Permanent Link dialog](./assets/screenshot.png)

## Used SharePoint Framework Version

![version](https://img.shields.io/badge/version-1.22.2-green.svg)

## Applies to

- [SharePoint Framework](https://aka.ms/spfx)
- [Microsoft 365 tenant](https://docs.microsoft.com/sharepoint/dev/spfx/set-up-your-developer-tenant)

## Prerequisites

1. **Document ID Service** must be activated on the target site collection:
   - Site Settings → Site Collection Features → **Document ID Service** → Activate
2. Node.js `>=22.14.0 < 23.0.0`
3. `@rushstack/heft` installed globally

## Solution

| Solution | Author(s) |
| -------- | --------- |
| spfx-copy-durable-link | \<YOUR_ORG\> |

## Version History

| Version | Date | Comments |
| ------- | ---- | -------- |
| 1.0.0 | December 2026 | Initial release |

## How It Works

1. The user selects a **single file** in a document library.
2. The **"Copy Permanent Link"** command appears in the command bar.
3. Clicking it fetches the document's `OData__dlc_DocId` via the SharePoint REST API.
4. A dialog displays the stable redirect URL and allows one-click copy to clipboard.

The redirect URL format is:
```
https://<tenant>.sharepoint.com/sites/<site>/_layouts/15/DocIdRedir.aspx?ID=<DocId>
```

## Minimal Path to Awesome

```bash
# Clone the repository
git clone https://github.com/<YOUR_ORG>/spfx-components.git
cd spfx-components/copy-durable-link

# Install dependencies
npm install

# Configure serve.json — replace the placeholder values
#   <YOUR_TENANT>  → your SharePoint tenant name (e.g. contoso)
#   <YOUR_SITE>    → the site path (e.g. sites/intranet)
# in config/serve.json

# Start local development server
heft start
```

Then navigate to your SharePoint document library. The command will be injected via the debug manifest.

## Build & Deploy

```bash
# Build and package
npm run build

# The .sppkg file is generated at:
#   sharepoint/solution/spfx-copy-durable-link.sppkg

# Upload the .sppkg to the SharePoint App Catalog
# Deploy tenant-wide or install on a specific site
```

## Configuration

No component properties are required. The extension auto-activates on all document libraries (List Template ID 101) when deployed.

To restrict activation to specific libraries, remove `ClientSideInstance.xml` from the feature manifest and manually add the custom action via PnP PowerShell or SharePoint Admin.

## Disclaimer

**THIS CODE IS PROVIDED *AS IS* WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTIES OF FITNESS FOR A PARTICULAR PURPOSE, MERCHANTABILITY, OR NON-INFRINGEMENT.**

## References

- [Getting started with SharePoint Framework](https://docs.microsoft.com/sharepoint/dev/spfx/set-up-your-developer-tenant)
- [SPFx List View Command Sets](https://docs.microsoft.com/sharepoint/dev/spfx/extensions/get-started/building-simple-cmdset-with-dialog-api)
- [Document ID Service in SharePoint](https://support.microsoft.com/office/enable-and-configure-unique-document-ids-ea7fee86-bd6f-4cc8-9365-8086e794c984)
- [Heft Documentation](https://heft.rushstack.io/)
- [Microsoft 365 Patterns and Practices](https://aka.ms/m365pnp)
