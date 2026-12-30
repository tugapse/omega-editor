/** Draws the faces of rocks beside the page, several at once. */
import { ChartRequest, RockChart } from './rock-chart';

/** One core is left for the page. */
const MOST = 6;

interface Job {
  request: ChartRequest;
  done: (chart: RockChart) => void;
  failed: (why: Error) => void;
}

export class RockWorkers {
  private static readonly free: Worker[] = [];
  private static made = 0;
  private static queue: Job[] = [];

  /** Draws them all, in the order they were asked for. */
  static draw(requests: readonly ChartRequest[]): Promise<RockChart[]> {
    const all = Promise.all(requests.map((request) => new Promise<RockChart>((done, failed) => RockWorkers.queue.push({ request, done, failed }))));
    RockWorkers.next();
    return all;
  }

  private static next(): void {
    const most = Math.min(Math.max((navigator.hardwareConcurrency || 2) - 1, 1), MOST);
    while (RockWorkers.queue.length && (RockWorkers.free.length || RockWorkers.made < most)) {
      const worker = RockWorkers.free.pop() ?? RockWorkers.create(), job = RockWorkers.queue.shift()!;
      worker.onmessage = ({ data }: MessageEvent<RockChart>) => { RockWorkers.free.push(worker); job.done(data); RockWorkers.next(); };
      worker.onerror = (e) => { worker.terminate(); RockWorkers.made--; job.failed(new Error(e.message || 'The rock worker failed')); RockWorkers.next(); };
      worker.postMessage(job.request);
    }
  }

  private static create(): Worker {
    RockWorkers.made++;
    return new Worker(new URL('./rock-chart.worker', import.meta.url), { type: 'module' });
  }
}
