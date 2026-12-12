// The bulk conversion. Lives at the top of the app, so it keeps going when you change tabs.
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { api, ApiError } from './api';
import { runQueue } from './runQueue';
import type { ImageItem } from './types';

export type LogEntry = { id: number; image?: ImageItem; error?: string };

export type BulkRun = {
	status: 'idle' | 'scanning' | 'running' | 'stopping' | 'finished' | 'stopped' | 'interrupted';
	/** Whether converted images are converted again too. */
	startOver: boolean;
	total: number;
	done: number;
	failed: number;
	log: LogEntry[];
	message: string;
};

const IDLE: BulkRun = { status: 'idle', startOver: false, total: 0, done: 0, failed: 0, log: [], message: '' };
const LOG_LIMIT = 100;

/** Statuses that concern one image only. Anything else is likely to hit every image. */
const SINGLE_IMAGE_ERRORS = [404, 422];

export const isActive = (run: BulkRun) => run.status === 'scanning' || run.status === 'running' || run.status === 'stopping';

export function useBulkRun(onEnd: () => void) {
	const [run, setRun] = useState<BulkRun>(IDLE);
	const stopRequested = useRef(false);
	const busy = useRef(false);
	const active = isActive(run);

	// Leaving the page ends the run, so ask first.
	useEffect(() => {
		if (!active) return;
		const warn = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [active]);

	const start = useCallback(async (startOver = false) => {
		if (busy.current) return;
		busy.current = true;
		stopRequested.current = false;
		setRun({ ...IDLE, status: 'scanning', startOver });

		const addEntry = (entry: LogEntry) => setRun((current) => ({
			...current,
			done: current.done + 1,
			failed: current.failed + (entry.error ? 1 : 0),
			log: [entry, ...current.log].slice(0, LOG_LIMIT),
		}));

		try {
			const { ids } = await api.queue(startOver);
			setRun((current) => ({ ...current, status: stopRequested.current ? 'stopping' : 'running', total: ids.length }));

			const result = await runQueue(ids, {
				convert: (id) => api.convert(id, startOver),
				onSuccess: (id, image) => addEntry({ id, image }),
				onFailure: (id, error) => addEntry({ id, error: error.message }),
				shouldStop: () => stopRequested.current,
				isFatal: (error) => !(error instanceof ApiError) || !SINGLE_IMAGE_ERRORS.includes(error.status ?? 0),
			});
			setRun((current) => ({ ...current, status: result.outcome, message: result.outcome === 'interrupted' ? result.error.message : '' }));
		} catch (error) {
			setRun((current) => ({ ...current, status: 'interrupted', message: (error as Error).message }));
		} finally {
			busy.current = false;
			onEnd();
		}
	}, [onEnd]);

	const stop = useCallback(() => {
		stopRequested.current = true;
		setRun((current) => (isActive(current) ? { ...current, status: 'stopping' } : current));
	}, []);

	return { run, start, stop };
}
