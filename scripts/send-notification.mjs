/**
 * Sends a phone notification to everyone who tapped "Notify me".
 *
 *   node scripts/send-notification.mjs service-account.json "Hack-O-Verse is open" "Register before 5 Feb" https://www.gdgvitpune.com/#events
 *
 * service-account.json: Firebase console > Project settings > Service accounts > Generate new
 * private key. Keep it on your own computer and never commit it.
 * Add --dry-run to check everything without sending.
 */
import { createSign } from 'node:crypto'
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2).filter((arg) => arg !== '--dry-run')
const dryRun = process.argv.includes('--dry-run')
const [keyFile, title, body, link = 'https://www.gdgvitpune.com/#events'] = args
if (!keyFile || !title || !body) {
	console.error(
		'Usage: node scripts/send-notification.mjs <service-account.json> <title> <text> [link] [--dry-run]',
	)
	process.exit(1)
}

const account = JSON.parse(readFileSync(keyFile, 'utf8'))
const base64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')

async function accessToken() {
	const now = Math.floor(Date.now() / 1000)
	const unsigned = `${base64({ alg: 'RS256', typ: 'JWT' })}.${base64({
		iss: account.client_email,
		scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore',
		aud: 'https://oauth2.googleapis.com/token',
		iat: now,
		exp: now + 3600,
	})}`
	const signature = createSign('RSA-SHA256')
		.update(unsigned)
		.sign(account.private_key, 'base64url')
	const response = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		body: new URLSearchParams({
			grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
			assertion: `${unsigned}.${signature}`,
		}),
	})
	const data = await response.json()
	if (!response.ok) throw new Error(`Sign-in failed: ${JSON.stringify(data)}`)
	return data.access_token
}

const headers = {
	Authorization: `Bearer ${await accessToken()}`,
	'Content-Type': 'application/json',
}
const project = `projects/${account.project_id}`
const firestore = `https://firestore.googleapis.com/v1/${project}/databases/(default)/documents/notify_tokens`

const devices = []
let pageToken = ''
do {
	const response = await fetch(
		`${firestore}?pageSize=300&pageToken=${pageToken}`,
		{ headers },
	)
	const page = await response.json()
	if (!response.ok) throw new Error(JSON.stringify(page))
	for (const document of page.documents ?? [])
		devices.push({
			name: document.name,
			token: document.fields.token.stringValue,
		})
	pageToken = page.nextPageToken ?? ''
} while (pageToken)

let sent = 0
let removed = 0
for (const device of devices) {
	const response = await fetch(
		`https://fcm.googleapis.com/v1/${project}/messages:send`,
		{
			method: 'POST',
			headers,
			body: JSON.stringify({
				validate_only: dryRun,
				message: {
					token: device.token,
					notification: { title, body },
					webpush: {
						notification: { icon: '/icons/icon-192.png' },
						fcm_options: { link },
					},
				},
			}),
		},
	)
	if (response.ok) sent++
	else if (response.status === 404) {
		// the person turned notifications off or removed the site
		if (!dryRun)
			await fetch(`https://firestore.googleapis.com/v1/${device.name}`, {
				method: 'DELETE',
				headers,
			})
		removed++
	} else console.error(await response.text())
}
console.log(
	`${dryRun ? 'Checked' : 'Sent to'} ${sent} of ${devices.length} devices, ${removed} no longer active.`,
)
