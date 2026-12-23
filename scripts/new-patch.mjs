/** Makes the secret link and the public hash for a new mission patch. See data/patches.ts. */
import { createHash, randomBytes } from 'node:crypto'

const code = randomBytes(9).toString('base64url')
const hash = createHash('sha256').update(code).digest('hex')
console.log(`
Link for the QR code (keep it secret until the event):
  https://www.gdgvitpune.com/patches#claim-${code}

Line for data/patches.ts:
  codeHash: '${hash}',

To make the QR code: open the link in Chrome, right-click the page, "Create QR code for this page".
`)
