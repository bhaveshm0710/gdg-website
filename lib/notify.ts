import type { FirebaseOptions } from 'firebase/app'

const config: FirebaseOptions = {
	apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}
const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY

export const notificationsConfigured = Boolean(
	config.apiKey && config.projectId && config.messagingSenderId && vapidKey,
)

export type NotifyResult = 'on' | 'blocked' | 'unsupported' | 'failed'

/** Asks for permission, then registers this device for "registration is open" alerts. */
export async function turnOnNotifications(): Promise<NotifyResult> {
	if (!('Notification' in window) || !('serviceWorker' in navigator))
		return 'unsupported'
	try {
		// Firebase is only downloaded once somebody taps the button
		const [{ getApps, initializeApp }, { getMessaging, getToken, isSupported }] =
			await Promise.all([
				import('firebase/app'),
				import('firebase/messaging'),
			])
		if (!(await isSupported())) return 'unsupported'
		if ((await Notification.requestPermission()) !== 'granted')
			return 'blocked'

		const app = getApps()[0] ?? initializeApp(config)
		const token = await getToken(getMessaging(app), { vapidKey })
		const response = await fetch('/api/notify', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ token }),
		})
		return response.ok ? 'on' : 'failed'
	} catch (error) {
		console.error('Could not turn on notifications:', error)
		return 'failed'
	}
}
