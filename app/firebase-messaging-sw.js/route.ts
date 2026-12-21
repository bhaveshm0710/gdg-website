/**
 * The service worker Firebase looks for at /firebase-messaging-sw.js. It is a route so the
 * (public) config comes from the environment instead of being copied into a file.
 */
export const dynamic = 'force-static'

const FIREBASE_VERSION = '12.9.0' // keep in step with package.json

export function GET() {
	const config = {
		apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
		authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
		projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
		storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
		messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
		appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
	}
	const script = config.projectId
		? `importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-messaging-compat.js');
firebase.initializeApp(${JSON.stringify(config)});
firebase.messaging();
`
		: '// Firebase is not configured\n'

	return new Response(script, {
		headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
	})
}
