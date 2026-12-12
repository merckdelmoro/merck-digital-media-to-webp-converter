// Converts images one at a time, so no single request runs long enough to time out.

export type QueueHandlers<T> = {
	convert: (id: number) => Promise<T>;
	onSuccess: (id: number, result: T) => void;
	onFailure: (id: number, error: Error) => void;
	shouldStop: () => boolean;
	/** True for errors that will repeat for every image, such as a lost connection or an expired login. */
	isFatal: (error: Error) => boolean;
};

export type QueueResult = { outcome: 'finished' | 'stopped' } | { outcome: 'interrupted'; error: Error };

/** Fatal errors in a row before the run ends. One slow or crashed image should not end it. */
export const MAX_FATAL_IN_A_ROW = 3;

export async function runQueue<T>(ids: number[], handlers: QueueHandlers<T>): Promise<QueueResult> {
	let fatalInARow = 0;

	for (const id of ids) {
		if (handlers.shouldStop()) return { outcome: 'stopped' };
		try {
			handlers.onSuccess(id, await handlers.convert(id));
			fatalInARow = 0;
		} catch (raw) {
			const error = raw instanceof Error ? raw : new Error(String(raw));
			handlers.onFailure(id, error);
			fatalInARow = handlers.isFatal(error) ? fatalInARow + 1 : 0;
			if (fatalInARow >= MAX_FATAL_IN_A_ROW) return { outcome: 'interrupted', error };
		}
	}
	return { outcome: 'finished' };
}
