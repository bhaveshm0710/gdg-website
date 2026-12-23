let audio: AudioContext | undefined

/** A short, quiet computer beep. Only ever called from a click, so nothing plays by itself. */
export function beep(pitch = 660, ms = 90) {
	try {
		audio ??= new AudioContext()
		void audio.resume()
		const tone = audio.createOscillator()
		const volume = audio.createGain()
		const end = audio.currentTime + ms / 1000
		tone.type = 'square'
		tone.frequency.value = pitch
		volume.gain.setValueAtTime(0.035, audio.currentTime)
		volume.gain.exponentialRampToValueAtTime(0.0001, end)
		tone.connect(volume).connect(audio.destination)
		tone.start()
		tone.stop(end)
	} catch {
		// no sound on this device: everything still works
	}
}
